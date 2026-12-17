'use client';

import { useEffect, useMemo, useState } from 'react';

export default function AdBanner({ position, ads = [], layout = 'horizontal', className = '' }) {
  const activeAds = useMemo(
    () => (ads || []).filter((ad) => ad.position === position && ad.status === 'active'),
    [ads, position]
  );
  const [index, setIndex] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    if (activeAds.length <= 1) return;
    setIndex(Math.floor(Math.random() * activeAds.length));
    const id = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setIndex((p) => (p + 1) % activeAds.length);
        setFade(true);
      }, 500);
    }, 15000);
    return () => clearInterval(id);
  }, [activeAds.length]);

  if (activeAds.length === 0) return null;
  const ad = activeAds[index % activeAds.length];

  return (
    <div className={'relative ' + className}>
      <span className="absolute top-1 right-1 bg-black/40 text-white text-[8px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider z-10">
        Iklan
      </span>
      <a
        href={ad.link_url}
        target="_blank"
        rel="noopener noreferrer"
        className={'block group overflow-hidden transition-opacity duration-500 ' + (fade ? 'opacity-100' : 'opacity-0')}
      >
        <img
          src={ad.image_url}
          alt={ad.title || 'Iklan'}
          className="w-full object-cover hover:opacity-90 h-auto max-h-[250px]"
        />
      </a>
    </div>
  );
}
