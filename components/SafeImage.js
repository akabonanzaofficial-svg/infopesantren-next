'use client';

import { useEffect, useState } from 'react';
import { FALLBACK_IMG } from '@/lib/api';

function normalize(src) {
  if (!src) return FALLBACK_IMG;
  return src.startsWith('http://') ? 'https://' + src.slice('http://'.length) : src;
}

export default function SafeImage({ src, alt = '', className = '', ...props }) {
  const [imgSrc, setImgSrc] = useState(normalize(src));

  useEffect(() => {
    setImgSrc(normalize(src));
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
