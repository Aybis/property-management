import { useState } from 'react';

interface AvatarThumbProps {
  src: string;
  alt: string;
  fallback: string;
  fallbackBg?: string;
  className?: string;
  rounded?: 'full' | 'xl' | 'lg';
}

export function AvatarThumb({
  src,
  alt,
  fallback,
  fallbackBg = '#E2E8F0',
  className = 'w-9 h-9',
  rounded = 'full',
}: AvatarThumbProps) {
  const [errored, setErrored] = useState(false);

  const radiusClass =
    rounded === 'full' ? 'rounded-full' : rounded === 'xl' ? 'rounded-xl' : 'rounded-lg';

  if (errored || !src) {
    return (
      <div
        className={`${className} ${radiusClass} flex items-center justify-center font-semibold text-xs text-slate-700 shrink-0 select-none`}
        style={{ backgroundColor: fallbackBg }}
        aria-label={alt}
      >
        {fallback}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setErrored(true)}
      className={`${className} ${radiusClass} object-cover shrink-0 bg-slate-200`}
    />
  );
}
