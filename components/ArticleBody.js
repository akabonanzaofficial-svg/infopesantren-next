'use client';

import { useEffect, useRef } from 'react';
import { FALLBACK_IMG } from '@/lib/api';

export default function ArticleBody({ html, className }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    const imgs = ref.current.querySelectorAll('img');
    imgs.forEach((img) => {
      img.setAttribute('referrerpolicy', 'no-referrer');
      img.setAttribute('loading', 'lazy');
      img.onerror = () => {
        if (img.src !== FALLBACK_IMG) img.src = FALLBACK_IMG;
      };
    });
  }, [html]);

  return (
    <div
      ref={ref}
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
