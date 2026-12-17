'use client';

import { useEffect, useState } from 'react';
import { FALLBACK_IMG } from '@/lib/api';

export default function SafeImage({ src, alt = '', className = '', ...props }) {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_IMG);

  useEffect(() => {
    setImgSrc(src || FALLBACK_IMG);
  }, [src]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      referrerPolicy="no-referrer"
      onError={() => {
        if (imgSrc !== FALLBACK_IMG) setImgSrc(FALLBACK_IMG);
      }}
      {...props}
    />
  );
}
