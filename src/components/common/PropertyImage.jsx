import { useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';

export default function PropertyImage({
  src,
  alt,
  className = '',
  fallbackTitle = 'RentEase Residence',
}) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={alt || fallbackTitle}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white/80 p-6 text-center ${className}`}
      >
        <Building2 size={28} className="text-sky-400" />
        <span className="text-xs font-medium text-white/85 line-clamp-2 max-w-[200px]">
          {fallbackTitle}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || fallbackTitle}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading="lazy"
    />
  );
}
