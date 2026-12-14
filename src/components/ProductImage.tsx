import { useState } from 'react';

interface ProductImageProps {
  src?: string;
  alt: string;
  className?: string;
}

export function ProductImage({ src, alt, className = 'w-14 h-14' }: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${className} rounded-sm bg-surface-container-high border border-outline-variant flex items-center justify-center shrink-0 text-on-surface-variant`}
        aria-label={alt}
      >
        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
          deployed_code
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${className} rounded-sm object-cover border border-outline-variant shrink-0 bg-surface-container-high`}
    />
  );
}
