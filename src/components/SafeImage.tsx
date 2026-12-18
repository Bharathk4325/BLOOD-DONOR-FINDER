import { useState } from 'react';

interface SafeImageProps {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
}

export function SafeImage({ src, fallbackSrc, alt, className = '' }: SafeImageProps) {
  const [currentSrc, setCurrentSrc] = useState(src);
  const [failedCompletely, setFailedCompletely] = useState(false);

  const handleError = () => {
    if (fallbackSrc && currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    } else {
      setFailedCompletely(true);
    }
  };

  if (failedCompletely) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-surface-container text-on-surface-variant p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="material-symbols-outlined material-symbols-filled text-primary text-4xl mb-2">
          health_and_safety
        </span>
        <span className="text-body-md font-medium text-on-surface">Blood Donor Finder Clinic</span>
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={handleError}
      className={className}
    />
  );
}
