'use client';

import { useEffect, useMemo, useState } from 'react';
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
    // Proxy publik (urutan: paling andal dulu)
    list.push('https://wsrv.nl/?url=' + encodeURIComponent(src));
    list.push('https://images.weserv.nl/?url=' + encodeURIComponent(src.replace(/^https?:\/\//i, '')));
    list.push('https://api.allorigins.win/raw?url=' + encodeURIComponent(src));
    list.push('https://corsproxy.io/?' + encodeURIComponent(src));
    // Worker sendiri sebagai cadangan terakhir
    list.push(API_BASE + '/api/img-proxy?url=' + encodeURIComponent(src));
  }

  list.push(FALLBACK_IMG);
  return list;
}

export default function SafeImage({ src, alt = '', className = '', ...props }) {
  const candidates = useMemo(() => buildCandidates(src), [src]);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    setIdx(0);
  }, [src]);

  function goNext() {
    setIdx((i) => (i < candidates.length - 1 ? i + 1 : i));
  }

  function handleLoad(e) {
    const img = e.currentTarget;
    // Jika gambar "berhasil" dimuat tapi kosong (0px), anggap gagal dan lanjut kandidat berikutnya
    if (img.naturalWidth === 0 && idx < candidates.length - 1) {
      goNext();
    }
  }

  return (
    <img
      key={candidates[idx]}
      src={candidates[idx]}
      alt={alt}
      className={className}
      loading="lazy"
      decoding="async"
      onError={goNext}
      onLoad={handleLoad}
      {...props}
    />
  );
}
