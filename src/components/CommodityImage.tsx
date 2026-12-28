import React, { useState } from 'react';
import { Package } from 'lucide-react';

interface Props {
  src: string;
  alt: string;
  className?: string;
  title?: string;
}

export const CommodityImage: React.FC<Props> = ({ src, alt, className = '', title }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1220] via-[#131D31] to-[#1E2C47] text-[#DAC088] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Package className="h-8 w-8 opacity-75" aria-hidden="true" />
        {title && (
          <span className="mt-2 px-4 text-center font-display text-lg text-[#F8F8F6]">
            {title}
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
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
