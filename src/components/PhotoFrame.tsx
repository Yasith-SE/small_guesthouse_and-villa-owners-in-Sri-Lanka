import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface PhotoFrameProps {
  src?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackTitle?: string;
}

export function PhotoFrame({
  src,
  alt,
  className = '',
  imgClassName = 'h-full w-full object-cover',
  fallbackTitle,
}: PhotoFrameProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#E8F2ED] via-[#EEF1EC] to-[#FBF3E6] p-4 text-center text-[#52635A] ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageIcon className="h-6 w-6 opacity-70" />
        <span className="text-xs font-medium">{fallbackTitle || alt}</span>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#EEF1EC] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        className={imgClassName}
        onError={() => setFailed(true)}
      />
    </div>
  );
}
