import {useCallback, useEffect, useRef, useState} from 'react';
import {
  fetchServerStatus,
  ServerEdition,
  ServerStatusData,
  StatusHistoryEntry,
} from '../services/mcApi';

const HISTORY_KEY = 'kiro_smp_status_history_v1';
const CACHE_KEY_PREFIX = 'kiro_smp_last_status_v1_';

function loadHistory(): StatusHistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(-20) : [];
  } catch {
    return [];
  }
}

function saveHistory(entries: StatusHistoryEntry[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(entries.slice(-20)));
  } catch {
    // Ignore storage quota issues
  }
}

function loadCachedStatus(edition: ServerEdition): ServerStatusData | null {
  try {
    const raw = localStorage.getItem(`${CACHE_KEY_PREFIX}${edition}`);
    if (!raw) return null;
    return JSON.parse(raw) as ServerStatusData;
  } catch {
    return null;
  }
}

function saveCachedStatus(status: ServerStatusData) {
  try {
    localStorage.setItem(`${CACHE_KEY_PREFIX}${status.edition}`, JSON.stringify(status));
  } catch {
    // Ignore storage quota issues
  }
}

export function useServerStatus(initialEdition: ServerEdition = 'java') {
  const [edition, setEdition] = useState<ServerEdition>(initialEdition);
  const [status, setStatus] = useState<ServerStatusData | null>(() => loadCachedStatus(initialEdition));
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);
  const [history, setHistory] = useState<StatusHistoryEntry[]>(() => loadHistory());
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const refresh = useCallback(
    async (targetEdition: ServerEdition = edition, isManual = false) => {
      if (isManual) {
        setRefreshing(true);
      } else if (!status) {
        setLoading(true);
      }
      setError(null);

      try {
        const result = await fetchServerStatus(targetEdition);
        if (!isMountedRef.current) return;
        setStatus(result);
        saveCachedStatus(result);

        setHistory((prev) => {
          const next: StatusHistoryEntry[] = [
            ...prev,
            {
              timestamp: result.checkedAt,
              online: result.online,
              playersOnline: result.playersOnline,
              latencyMs: result.latencyMs,
              edition: targetEdition,
            },
          ].slice(-20);
          saveHistory(next);
          return next;
        });
      } catch {
        if (!isMountedRef.current) return;
        setError('تعذر الاتصال بخدمة فحص حالة السيرفر الآن. تأكد من اتصالك بالإنترنت ثم أعد المحاولة.');
      } finally {
        if (isMountedRef.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [edition, status]
  );

  const switchEdition = useCallback(
    (nextEdition: ServerEdition) => {
      setEdition(nextEdition);
      const cached = loadCachedStatus(nextEdition);
      if (cached) {
        setStatus(cached);
      }
      void refresh(nextEdition, true);
    },
    [refresh]
  );

  useEffect(() => {
    void refresh(edition, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = window.setInterval(() => {
      void refresh(edition, false);
    }, 30000);
    return () => window.clearInterval(id);
  }, [autoRefresh, edition, refresh]);

  return {
    edition,
    switchEdition,
    status,
    loading,
    refreshing,
    error,
    autoRefresh,
    setAutoRefresh,
    history: history.filter((h) => h.edition === edition),
    refresh: () => refresh(edition, true),
  };
}
