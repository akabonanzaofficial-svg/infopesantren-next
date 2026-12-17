'use client';

import { useEffect, useMemo, useState } from 'react';
import { FALLBACK_IMG } from '@/lib/api';

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ||
  'https://infopesantren-api.akabonanza-official.workers.dev';

function normalize(src) {
  if (!src) return '';
  return /^http:\/\//i.test(src) ? 'https://' + src.slice(7) : src;
}

function isInternal(src) {
  return (
    src.startsWith('https://media.infopesantren.online/') ||
    src.startsWith('https://infopesantren.online/')
  );
}

function buildDuckDuckGoProxy(src) {
  return 'https://external-content.duckduckgo.com/iu/?u=' + encodeURIComponent(src);
}

function buildConsumetProxy(src) {
  return 'https://api.consumet.org/manga/mangapill/proxy?url=' + encodeURIComponent(src);
}

function buildWorkerProxy(src) {
  return API_BASE + '/api/img-proxy?url=' + encodeURIComponent(src);
}

export default function SafeImage({ src, alt = '', className = '', ...props }) {
  const normalized = normalize(src);

  const candidates = useMemo(() => {
    if (!normalized) return [FALLBACK_IMG];
    const arr = [normalized];

    if (!isInternal(normalized)) {
      // Coba beberapa proxy publik sebagai cadangan
      arr.push(buildDuckDuckGoProxy(normalized));
      arr.push(buildConsumetProxy(normalized));
      // Worker proxy sebagai cadangan terakhir
      arr.push(buildWorkerProxy(normalized));
    }
    arr.push(FALLBACK_IMG);
    return arr;
  }, [normalized]);

  const [idx, setIdx] = useState(0);

  useEffect(() => {
    setIdx(0);
  }, [normalized]);

  return (
    <img
      src={candidates[idx]}
      alt={alt}
      className={className}
      onError={() => setIdx((i) => Math.min(i + 1, candidates.length - 1))}
      {...props}
    />
  );
}
