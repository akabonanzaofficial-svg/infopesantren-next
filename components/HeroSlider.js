'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { formatTanggal } from '@/lib/api';
import SafeImage from './SafeImage';

export default function HeroSlider({ items = [] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (items.length <= 1) return;
    const id = setInterval(() => {
      setActive((prev) => (prev + 1) % items.length);
    }, 6000);
    return () => clearInterval(id);
  }, [items.length]);

  if (!items || items.length === 0) return null;

  return (
    <div className="relative mb-4 rounded-2xl overflow-hidden bg-gray-900 h-[400px] md:h-[500px] shadow-xl">
      {items.map((article, index) => (
        <div
          key={article.id}
          className={
            'absolute inset-0 transition-opacity duration-700 ' +
            (index === active ? 'opacity-100' : 'opacity-0 pointer-events-none')
          }
        >
          <SafeImage
            src={article.image_url}
            alt={article.title}
            className="absolute inset-0 w-full h-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-gold-500 text-gray-900 mb-4">
              {article.category || 'Berita'}
            </span>

            <h2 className="text-lg md:text-4xl font-bold text-white leading-tight mb-3 max-w-3xl">
              <Link
                href={'/berita/' + article.slug}
                className="hover:text-gold-300 transition-colors line-clamp-3"
              >
                {article.title}
              </Link>
            </h2>

            <p className="text-gray-300 text-xs md:text-base max-w-2xl line-clamp-2 mb-4">
              {article.summary}
            </p>

            <div className="flex items-center gap-4 text-sm text-gray-400">
              <span>{formatTanggal(article.published_at)}</span>
            </div>
          </div>
        </div>
      ))}

      {items.length > 1 && (
        <>
          <button
            onClick={() => setActive((prev) => (prev - 1 + items.length) % items.length)}
            aria-label="Sebelumnya"
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/30 hover:bg-black/60 text-white transition-colors z-10"
          >
            ‹
          </button>

          <button
            onClick={() => setActive((prev) => (prev + 1) % items.length)}
            aria-label="Berikutnya"
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/30 hover:bg-black/60 text-white transition-colors z-10"
          >
            ›
          </button>

          <div className="absolute bottom-4 right-6 flex gap-2 z-10">
            {items.map((_, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                aria-label={'Slide ' + (i + 1)}
                className={
                  'h-2 rounded-full transition-all ' +
                  (i === active ? 'bg-gold-400 w-6' : 'bg-white/40 w-2')
                }
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
