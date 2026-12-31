import {useState} from 'react';
import {Shield} from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  pixelated?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  pixelated = false,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#171B26] via-[#11141C] to-[#090A0F] text-[#9CA3AF] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Shield className="h-8 w-8 text-[#F5C542]/70" />
        {fallbackLabel && (
          <span className="mt-2 px-3 text-center text-xs font-semibold text-[#D1D5DB]">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${pixelated ? '[image-rendering:pixelated]' : ''} ${className}`}
      loading="lazy"
    />
  );
}
