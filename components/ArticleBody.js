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
      img.setAttribute('decoding', 'async');

      if (img.src.startsWith('http://')) {
        img.src = img.src.replace('http://', 'https://');
      }

      // Jika gambar sudah terlanjur gagal dimuat sebelum atribut terpasang, coba ulang
      if (img.complete && img.naturalWidth === 0) {
        const currentSrc = img.getAttribute('src');
        if (currentSrc) {
          img.setAttribute('src', '');
          setTimeout(() => {
            img.setAttribute('src', currentSrc);
          }, 50);
        }
      }

      img.onerror = () => {
        if (img.getAttribute('src') !== FALLBACK_IMG) {
          img.setAttribute('src', FALLBACK_IMG);
        }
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
