import {SERVER_HOST} from '../data/modes';

export type ServerEdition = 'java' | 'bedrock';

export interface OnlinePlayerSample {
  name: string;
  uuid?: string;
}

export interface ServerStatusData {
  edition: ServerEdition;
  host: string;
  ip?: string;
  port?: number;
  online: boolean;
  playersOnline: number;
  playersMax: number;
  playerList: OnlinePlayerSample[];
  version?: string;
  software?: string;
  motdLines: string[];
  motdRawLines: string[];
  iconBase64?: string;
  latencyMs: number;
  sourceApi: string;
  checkedAt: number;
  hostname?: string;
  map?: string;
}

export interface PlayerProfileResult {
  username: string;
  uuid: string;
  skinUrl?: string;
  avatarUrl: string;
  bodyUrl: string;
  createdAt?: string;
  usernameHistory?: {username: string; changed_at?: string}[];
}

export interface StatusHistoryEntry {
  timestamp: number;
  online: boolean;
  playersOnline: number;
  latencyMs: number;
  edition: ServerEdition;
}

function stripMinecraftFormatting(text: string): string {
  return text.replace(/§[0-9a-fk-or]/gi, '').trim();
}

async function fetchWithTimeout(url: string, timeoutMs = 9000): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      cache: 'no-store',
    });
  } finally {
    window.clearTimeout(timer);
  }
}

async function fetchFromMcSrvStat(edition: ServerEdition): Promise<ServerStatusData> {
  const start = performance.now();
  const endpoint =
    edition === 'bedrock'
      ? `https://api.mcsrvstat.us/bedrock/3/${encodeURIComponent(SERVER_HOST)}`
      : `https://api.mcsrvstat.us/3/${encodeURIComponent(SERVER_HOST)}`;

  const res = await fetchWithTimeout(endpoint);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const data = await res.json();
  const latencyMs = Math.round(performance.now() - start);

  const rawList: OnlinePlayerSample[] = Array.isArray(data?.players?.list)
    ? data.players.list
        .map((p: string | {name?: string; uuid?: string}) =>
          typeof p === 'string'
            ? {name: p}
            : {name: p.name ?? '', uuid: p.uuid}
        )
        .filter((p: OnlinePlayerSample) => Boolean(p.name))
    : [];

  const motdLines: string[] = Array.isArray(data?.motd?.clean)
    ? data.motd.clean.map((l: string) => stripMinecraftFormatting(l)).filter(Boolean)
    : Array.isArray(data?.motd?.raw)
      ? data.motd.raw.map((l: string) => stripMinecraftFormatting(l)).filter(Boolean)
      : [];

  const motdRawLines: string[] = Array.isArray(data?.motd?.raw)
    ? data.motd.raw.filter((l: unknown): l is string => typeof l === 'string' && l.trim().length > 0)
    : [];

  return {
    edition,
    host: SERVER_HOST,
    ip: typeof data?.ip === 'string' ? data.ip : undefined,
    port: typeof data?.port === 'number' ? data.port : undefined,
    online: Boolean(data?.online),
    playersOnline: typeof data?.players?.online === 'number' ? data.players.online : 0,
    playersMax: typeof data?.players?.max === 'number' ? data.players.max : 0,
    playerList: rawList,
    version: typeof data?.version === 'string' ? data.version : undefined,
    software: typeof data?.software === 'string' ? data.software : undefined,
    motdLines,
    motdRawLines,
    iconBase64: typeof data?.icon === 'string' ? data.icon : undefined,
    latencyMs,
    sourceApi: 'api.mcsrvstat.us',
    checkedAt: Date.now(),
    hostname: typeof data?.hostname === 'string' ? data.hostname : SERVER_HOST,
    map: typeof data?.map?.clean === 'string' ? data.map.clean : undefined,
  };
}

async function fetchFromMcStatusIo(edition: ServerEdition): Promise<ServerStatusData> {
  const start = performance.now();
  const endpoint = `https://api.mcstatus.io/v2/status/${edition}/${encodeURIComponent(SERVER_HOST)}`;
  const res = await fetchWithTimeout(endpoint);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const data = await res.json();
  const latencyMs = Math.round(performance.now() - start);

  const rawList: OnlinePlayerSample[] = Array.isArray(data?.players?.list)
    ? data.players.list
        .map((p: {name_clean?: string; name_raw?: string; uuid?: string}) => ({
          name: p.name_clean ?? stripMinecraftFormatting(p.name_raw ?? ''),
          uuid: p.uuid,
        }))
        .filter((p: OnlinePlayerSample) => Boolean(p.name))
    : [];

  const motdClean =
    typeof data?.motd?.clean === 'string'
      ? data.motd.clean
          .split('\n')
          .map((l: string) => l.trim())
          .filter(Boolean)
      : [];

  const motdRawLines =
    typeof data?.motd?.raw === 'string'
      ? data.motd.raw
          .split('\n')
          .map((l: string) => l.trim())
          .filter(Boolean)
      : [];

  return {
    edition,
    host: SERVER_HOST,
    ip: typeof data?.ip_address === 'string' ? data.ip_address : undefined,
    port: typeof data?.port === 'number' ? data.port : undefined,
    online: Boolean(data?.online),
    playersOnline: typeof data?.players?.online === 'number' ? data.players.online : 0,
    playersMax: typeof data?.players?.max === 'number' ? data.players.max : 0,
    playerList: rawList,
    version:
      typeof data?.version?.name_clean === 'string'
        ? data.version.name_clean
        : typeof data?.version?.name === 'string'
          ? data.version.name
          : undefined,
    software: typeof data?.software === 'string' ? data.software : undefined,
    motdLines: motdClean,
    motdRawLines,
    iconBase64: typeof data?.icon === 'string' ? data.icon : undefined,
    latencyMs,
    sourceApi: 'api.mcstatus.io',
    checkedAt: Date.now(),
    hostname: typeof data?.host === 'string' ? data.host : SERVER_HOST,
  };
}

export async function fetchServerStatus(edition: ServerEdition = 'java'): Promise<ServerStatusData> {
  let primary: ServerStatusData | null = null;
  let primaryError: unknown = null;

  try {
    primary = await fetchFromMcStatusIo(edition);
    if (primary.online) {
      return primary;
    }
  } catch (err) {
    primaryError = err;
  }

  // If primary failed or returned offline, cross-verify with mcsrvstat.us
  try {
    const backup = await fetchFromMcSrvStat(edition);
    if (backup.online || !primary) {
      return backup;
    }
    return primary;
  } catch (backupError) {
    if (primary) {
      return primary;
    }
    throw primaryError ?? backupError;
  }
}

export async function lookupPlayerProfile(rawUsername: string): Promise<PlayerProfileResult> {
  const username = rawUsername.trim();
  if (!/^[A-Za-z0-9_]{3,16}$/.test(username)) {
    throw new Error('أدخل اسم لاعب ماين كرافت صحيح (3 إلى 16 حرفاً إنجليزياً أو رقماً أو _).');
  }

  const res = await fetchWithTimeout(
    `https://api.ashcon.app/mojang/v2/user/${encodeURIComponent(username)}`,
    9000
  );

  if (res.status === 404) {
    throw new Error('لم يتم العثور على هذا اللاعب في حسابات Mojang الرسمية.');
  }
  if (!res.ok) {
    throw new Error('تعذر جلب بيانات اللاعب حالياً، حاول مرة أخرى بعد لحظات.');
  }

  const data = await res.json();
  const resolvedName = typeof data?.username === 'string' ? data.username : username;
  const uuid = typeof data?.uuid === 'string' ? data.uuid : '';

  return {
    username: resolvedName,
    uuid,
    skinUrl: typeof data?.textures?.skin?.url === 'string' ? data.textures.skin.url : undefined,
    avatarUrl: `https://mc-heads.net/avatar/${encodeURIComponent(resolvedName)}/128`,
    bodyUrl: `https://mc-heads.net/body/${encodeURIComponent(resolvedName)}/240`,
    createdAt: typeof data?.created_at === 'string' ? data.created_at : undefined,
    usernameHistory: Array.isArray(data?.username_history) ? data.username_history : undefined,
  };
}
