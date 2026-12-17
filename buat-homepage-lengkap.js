const fs = require('fs');
const path = require('path');

const files = {
  // Update BeritaCard agar mendukung varian 'compact' (untuk Trending & Khazanah)
  'components/BeritaCard.js': `import Link from 'next/link';
import { formatTanggal, FALLBACK_IMG } from '@/lib/api';

export default function BeritaCard({ item, section = 'berita', variant = 'default' }) {
  const img = item.image_url || FALLBACK_IMG;
  const href = '/' + section + '/' + item.slug;

  if (variant === 'compact') {
    return (
      <Link
        href={href}
        className="group flex gap-3 p-3 rounded-lg bg-white hover:bg-brand-50 transition-colors border-b border-gray-100 last:border-0"
      >
        <div className="w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-gray-200">
          <img
            src={img}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-[10px] font-semibold text-brand-700 uppercase tracking-wider">
            {item.category || section}
          </span>
          <h4 className="text-sm font-semibold text-gray-900 mt-0.5 line-clamp-2 leading-snug group-hover:text-brand-700 transition-colors">
            {item.title}
          </h4>
          <div className="flex items-center gap-2 mt-1.5 text-[10px] text-gray-400">
            <span>{formatTanggal(item.published_at)}</span>
          </div>
        </div>
      </Link>
    );
  }

  let subtitle = item.summary || '';
  if (section === 'pesantren' && item.alamat) subtitle = item.alamat;

  return (
    <Link
      href={href}
      className="group bg-white rounded-xl overflow-hidden border border-gray-100 hover:border-brand-200 hover:shadow-lg transition-all duration-300 block"
    >
      <div className="relative h-48 overflow-hidden bg-gray-200">
        <img
          src={img}
          alt={item.image_alt || item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute top-3 left-3">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-white bg-brand-600">
            {item.category || section}
          </span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-lg font-bold text-gray-900 leading-snug group-hover:text-brand-700 transition-colors line-clamp-2">
          {item.title}
        </h3>
        <p className="text-sm text-gray-500 mt-2 line-clamp-2 leading-relaxed">
          {subtitle}
        </p>
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
          <span className="text-xs text-gray-400">{formatTanggal(item.published_at)}</span>
          <span className="text-xs font-semibold text-brand-700 opacity-0 group-hover:opacity-100 transition-opacity">
            Baca →
          </span>
        </div>
      </div>
    </Link>
  );
}
`,

  // Hero Slider (Client Component)
  'components/HeroSlider.js': `'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { formatTanggal, FALLBACK_IMG } from '@/lib/api';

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
          <img
            src={article.image_url || FALLBACK_IMG}
            alt={article.title}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-gold-500 text-gray-900 mb-4">
              {article.category || 'Berita'}
            </span>
            <h2 className="text-lg md:text-4xl font-bold text-white leading-tight mb-3 max-w-3xl">
              <Link href={'/berita/' + article.slug} className="hover:text-gold-300 transition-colors line-clamp-3">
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
`,

  // Beranda Lengkap
  'app/page.js': `import Link from 'next/link';
import { getHomeData, formatTanggal } from '@/lib/api';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AdBanner from '@/components/AdBanner';
import BeritaCard from '@/components/BeritaCard';
import HeroSlider from '@/components/HeroSlider';

export const revalidate = 60;

export default async function HomePage() {
  const data = await getHomeData();
  const featured = data.featured || [];
  const latestBerita = data.latestBerita || [];
  const trending = data.trending || [];
  const featuredProgram = data.featuredProgram || [];
  const featuredTokoh = data.featuredTokoh || [];
  const upcomingAgenda = data.upcomingAgenda || [];
  const latestKhazanah = data.latestKhazanah || [];
  const featuredPesantren = data.featuredPesantren || [];
  const ads = data.ads || [];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col pb-16 md:pb-0">
      <Header />

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <AdBanner position="header" ads={ads} className="mb-8 rounded-lg overflow-hidden shadow-sm" />

          <HeroSlider items={featured} />

          <AdBanner position="hero" ads={ads} className="mb-10 rounded-lg overflow-hidden shadow-sm" />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
            {/* Kolom Utama */}
            <div className="lg:col-span-2 space-y-10">
              <div>
                <div className="flex items-center gap-2 mb-5">
                  <h2 className="text-xl font-bold text-gray-900">Berita Terbaru</h2>
                  <div className="flex-1 h-px bg-gray-200" />
                  <Link href="/berita" className="text-xs font-semibold text-brand-700">
                    Lihat Semua →
                  </Link>
                </div>

                {latestBerita.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {latestBerita.map((article, index) => (
                      <div key={article.id} className={index === 1 || index === 3 ? 'contents' : ''}>
                        <BeritaCard item={article} section="berita" />
                        {index === 1 && (
                          <div className="md:col-span-2">
                            <AdBanner position="feed-1" ads={ads} className="rounded-lg overflow-hidden shadow-sm" />
                          </div>
                        )}
                        {index === 3 && (
                          <div className="md:col-span-2">
                            <AdBanner position="feed-2" ads={ads} className="rounded-lg overflow-hidden shadow-sm" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">Belum ada berita.</p>
                )}
              </div>

              {featuredProgram.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-5">
                    <h2 className="text-xl font-bold text-gray-900">Program Unggulan</h2>
                    <div className="flex-1 h-px bg-gray-200" />
                    <Link href="/program" className="text-xs font-semibold text-brand-700">
                      Lihat Semua →
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {featuredProgram.map((p) => (
                      <BeritaCard key={p.id} item={p} section="program" />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-8">
              <AdBanner position="sidebar" ads={ads} className="rounded-lg overflow-hidden shadow-sm" />

              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Trending</h2>
                <div className="bg-white rounded-xl border border-gray-100 p-2 shadow-sm">
                  {trending.length > 0 ? (
                    trending.map((article) => (
                      <BeritaCard key={article.id} item={article} section="berita" variant="compact" />
                    ))
                  ) : (
                    <p className="p-3 text-sm text-gray-500">Belum ada trending.</p>
                  )}
                </div>
              </div>

              {upcomingAgenda.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Agenda Terdekat</h2>
                  <div className="space-y-3">
                    {upcomingAgenda.map((a) => {
                      const d = a.date_start ? new Date(a.date_start) : null;
                      const day = d ? d.getDate() : '-';
                      const month = d ? d.toLocaleDateString('id-ID', { month: 'short' }).toUpperCase() : '-';
                      return (
                        <Link
                          key={a.id}
                          href={'/agenda/' + a.slug}
                          className="group bg-white rounded-xl overflow-hidden border border-gray-100 hover:border-brand-200 hover:shadow-lg transition-all flex"
                        >
                          <div className="w-24 flex-shrink-0 bg-gradient-to-br from-brand-700 to-brand-900 text-white flex flex-col items-center justify-center p-2">
                            <span className="text-2xl font-extrabold leading-none">{day}</span>
                            <span className="text-xs font-bold mt-1 text-gold-300 tracking-wider">{month}</span>
                          </div>
                          <div className="flex-1 p-4 min-w-0">
                            <h3 className="text-base font-bold text-gray-900 leading-snug group-hover:text-brand-700 line-clamp-2">
                              {a.title}
                            </h3>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {latestKhazanah.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-4">Khazanah</h2>
                  <div className="bg-white rounded-xl border border-gray-100 p-2 shadow-sm">
                    {latestKhazanah.map((k) => (
                      <BeritaCard key={k.id} item={k} section="khazanah" variant="compact" />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {featuredPesantren.length > 0 && (
            <div className="mb-12">
              <div className="flex items-center gap-2 mb-5">
                <h2 className="text-xl font-bold text-gray-900">Pesantren Pilihan</h2>
                <div className="flex-1 h-px bg-gray-200" />
                <Link href="/pesantren" className="text-xs font-semibold text-brand-700">
                  Lihat Semua →
                </Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                {featuredPesantren.map((p) => (
                  <BeritaCard key={p.id} item={p} section="pesantren" />
                ))}
              </div>
            </div>
          )}

          {featuredTokoh.length > 0 && (
            <div className="mb-12">
              <div className="flex items-center gap-2 mb-5">
                <h2 className="text-xl font-bold text-gray-900">Tokoh Pilihan</h2>
                <div className="flex-1 h-px bg-gray-200" />
                <Link href="/tokoh" className="text-xs font-semibold text-brand-700">
                  Lihat Semua →
                </Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                {featuredTokoh.map((t) => (
                  <BeritaCard key={t.id} item={t} section="tokoh" />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer ads={ads} />

      {/* Mobile Sticky Ad */}
      {ads.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.1)] md:hidden">
          <AdBanner position="mobile-sticky" ads={ads} className="max-h-[100px] overflow-hidden" />
        </div>
      )}
    </div>
  );
}
`
};

for (const [filePath, content] of Object.entries(files)) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Dibuat/Diperbarui:', filePath);
}
console.log('HOMEPAGE LENGKAP BERHASIL DIBUAT!');