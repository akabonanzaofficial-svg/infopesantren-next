'use client';

import { useEffect, useRef } from 'react';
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

function buildCandidates(src) {
  const norm = normalize(src);
  if (!norm) return [FALLBACK_IMG];
  const arr = [norm];

  if (!isInternal(norm)) {
    arr.push(buildDuckDuckGoProxy(norm));
    arr.push(buildConsumetProxy(norm));
    arr.push(buildWorkerProxy(norm));
  }
  arr.push(FALLBACK_IMG);
  return arr;
}

export default function ArticleBody({ html, className }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    const imgs = ref.current.querySelectorAll('img');
    imgs.forEach((img) => {
      const original = normalize(img.getAttribute('src') || '');
      if (!original) return;
      const candidates = buildCandidates(original);
      let i = 0;
      img.setAttribute('src', candidates[0]);
      img.setAttribute('loading', 'lazy');
      img.setAttribute('decoding', 'async');
      img.onerror = () => {
        i++;
        if (i < candidates.length) img.setAttribute('src', candidates[i]);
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
