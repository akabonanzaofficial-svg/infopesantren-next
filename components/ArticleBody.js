'use client';

import { useEffect, useRef } from 'react';
import { FALLBACK_IMG } from '@/lib/api';

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ||
  'https://infopesantren-api.akabonanza-official.workers.dev';

function normalize(src) {
  if (!src) return '';
  const s = String(src).trim();
  return /^http:\/\//i.test(s) ? 'https://' + s.slice(7) : s;
}

function isInternal(src) {
  return (
    src.startsWith('https://media.infopesantren.online/') ||
    src.startsWith('https://infopesantren.online/')
  );
}

function buildCandidates(rawSrc) {
  const src = normalize(rawSrc);
  if (!src) return [FALLBACK_IMG];

  const list = [src];

  if (!isInternal(src)) {
    list.push('https://wsrv.nl/?url=' + encodeURIComponent(src));
    list.push('https://images.weserv.nl/?url=' + encodeURIComponent(src.replace(/^https?:\/\//i, '')));
    list.push('https://api.allorigins.win/raw?url=' + encodeURIComponent(src));
    list.push('https://corsproxy.io/?' + encodeURIComponent(src));
    list.push(API_BASE + '/api/img-proxy?url=' + encodeURIComponent(src));
  }

  list.push(FALLBACK_IMG);
  return list;
}

export default function ArticleBody({ html, className }) {
  const ref = useRef(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const imgs = Array.from(root.querySelectorAll('img'));

    imgs.forEach((img) => {
      const original = img.getAttribute('src') || img.getAttribute('data-src') || '';
      if (!original) return;

      const candidates = buildCandidates(original);
      let idx = 0;

      img.setAttribute('loading', 'lazy');
      img.setAttribute('decoding', 'async');
      img.setAttribute('src', candidates[0]);

      const handleError = () => {
        idx++;
        if (idx < candidates.length) {
          img.setAttribute('src', candidates[idx]);
        }
      };

      const handleLoad = () => {
        // Gambar kosong (naturalWidth 0) → lanjut kandidat berikutnya
        if (img.naturalWidth === 0 && idx < candidates.length - 1) {
          idx++;
          img.setAttribute('src', candidates[idx]);
        }
      };

      img.addEventListener('error', handleError);
      img.addEventListener('load', handleLoad);

      // Bersihkan saat komponen update/unmount
      img.__cleanupImgCascade = () => {
        img.removeEventListener('error', handleError);
        img.removeEventListener('load', handleLoad);
      };

      // Jika sudah terlanjur gagal sebelum listener terpasang
      if (img.complete && img.naturalWidth === 0 && candidates.length > 1) {
        idx = 1;
        img.setAttribute('src', candidates[idx]);
      }
    });

    return () => {
      imgs.forEach((img) => {
        if (img.__cleanupImgCascade) img.__cleanupImgCascade();
      });
    };
  }, [html]);

  return (
    <div
      ref={ref}
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
