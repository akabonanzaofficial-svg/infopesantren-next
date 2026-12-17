const fs = require('fs');
const path = require('path');

const files = {
  'lib/api.js': `const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'https://infopesantren-api.akabonanza-official.workers.dev';

async function apiGet(pathUrl, revalidate = 60) {
  const res = await fetch(API_BASE + pathUrl, { next: { revalidate } });
  if (!res.ok) throw new Error('API ' + pathUrl + ' gagal: ' + res.status);
  const json = await res.json();
  if (!json.success) throw new Error(json.error || 'API error');
  return json.data;
}

export async function getHomeData() {
  return apiGet('/api/next/home', 60);
}

export async function getSectionData(section, page = 1, limit = 12) {
  return apiGet('/api/next/section?section=' + section + '&page=' + page + '&limit=' + limit, 60);
}

export async function getArticle(section, slug) {
  return apiGet('/api/next/article?section=' + section + '&slug=' + encodeURIComponent(slug), 60);
}

export async function getSlugs() {
  return apiGet('/api/next/slugs', 300);
}

export async function searchArticles(q) {
  return apiGet('/api/next/search?q=' + encodeURIComponent(q), 30);
}

export function formatTanggal(iso, opts = {}) {
  if (!iso) return '-';
  try {
    return new Date(iso).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'long', year: 'numeric', ...opts,
    });
  } catch {
    return '-';
  }
}

export const FALLBACK_IMG =
  'https://images.pexels.com/photos/7222432/pexels-photo-7222432.jpeg?auto=compress&w=800';
`,

  'app/globals.css': `@import "tailwindcss";

@theme {
  --color-brand-50: #ecfdf5;
  --color-brand-100: #d1fae5;
  --color-brand-200: #a7f3d0;
  --color-brand-300: #6ee7b7;
  --color-brand-400: #34d399;
  --color-brand-500: #10b981;
  --color-brand-600: #059669;
  --color-brand-700: #047857;
  --color-brand-800: #065f46;
  --color-brand-900: #064e3b;

  --color-gold-50: #fffbeb;
  --color-gold-100: #fef3c7;
  --color-gold-200: #fde68a;
  --color-gold-300: #fcd34d;
  --color-gold-400: #fbbf24;
  --color-gold-500: #f59e0b;
  --color-gold-600: #d97706;
  --color-gold-700: #b45309;
  --color-gold-800: #92400e;
  --color-gold-900: #78350f;

  --font-sans: var(--font-inter), system-ui, sans-serif;
  --font-serif: var(--font-merriweather), Georgia, serif;
}

body {
  background-color: #f8f9fa;
  color: #1a1a2e;
}

.article-body {
  font-family: var(--font-serif);
  line-height: 1.8;
}
.article-body p { margin-bottom: 1rem; }
.article-body h2 {
  font-family: var(--font-sans);
  font-size: 1.5rem;
  font-weight: 700;
  margin: 1.5rem 0 0.75rem;
}
.article-body h3 {
  font-family: var(--font-sans);
  font-size: 1.25rem;
  font-weight: 700;
  margin: 1.25rem 0 0.5rem;
}
.article-body img {
  border-radius: 0.5rem;
  margin: 1.5rem 0 0.5rem;
  max-width: 100%;
  height: auto;
}
.article-body a { color: #047857; text-decoration: underline; }
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
`,

  'app/layout.js': `import './globals.css';
import { Inter, Merriweather } from 'next/font/google';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const merriweather = Merriweather({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-merriweather',
  display: 'swap',
});

export const metadata = {
  metadataBase: new URL('https://infopesantren.online'),
  title: {
    default: 'InfoPesantren.online — Portal Informasi Pesantren Indonesia',
    template: '%s — InfoPesantren.online',
  },
  description:
    'Portal Berita dan Informasi Pesantren Indonesia. Sajian lengkap berita terkini, khazanah Islam, profil ulama, agenda, dan program pesantren.',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={inter.variable + ' ' + merriweather.variable}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
`,

  'components/AdBanner.js': `'use client';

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
`,

  'components/BeritaCard.js': `import Link from 'next/link';
import { formatTanggal, FALLBACK_IMG } from '@/lib/api';

export default function BeritaCard({ item, section = 'berita' }) {
  const img = item.image_url || FALLBACK_IMG;
  return (
    <Link
      href={'/' + section + '/' + item.slug}
      className="group bg-white rounded-xl overflow-hidden border border-gray-100 hover:border-brand-200 hover:shadow-lg transition-all duration-300 block"
    >
      <div className="relative h-48 overflow-hidden bg-gray-200">
        <img
          src={img}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute top-3 left-3">
          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-white bg-brand-600">
            {item.category || 'Berita'}
          </span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-lg font-bold text-gray-900 leading-snug group-hover:text-brand-700 transition-colors line-clamp-2">
          {item.title}
        </h3>
        <p className="text-sm text-gray-500 mt-2 line-clamp-2 leading-relaxed">
          {item.summary}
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

  'components/Header.js': `import Link from 'next/link';

const NAV_ITEMS = [
  { key: 'home', label: 'Beranda', path: '/' },
  { key: 'berita', label: 'Berita', path: '/berita' },
  { key: 'program', label: 'Program', path: '/program' },
  { key: 'khazanah', label: 'Khazanah', path: '/khazanah' },
  { key: 'tokoh', label: 'Tokoh', path: '/tokoh' },
  { key: 'pesantren', label: 'Pesantren', path: '/pesantren' },
  { key: 'agenda', label: 'Agenda', path: '/agenda' },
];

export default function Header() {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-brand-600 to-brand-800 p-2 rounded-lg shadow-md text-gold-300 font-bold">
              IP
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-gray-900 leading-tight">
                Info<span className="text-brand-700">Pesantren</span>
                <span className="text-gold-500">.online</span>
              </h1>
              <p className="text-[10px] text-gray-500 tracking-widest uppercase font-medium">
                Portal Informasi Pesantren Indonesia
              </p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.key}
                href={item.path}
                className="px-3 py-1.5 rounded-md text-sm font-medium text-gray-600 hover:text-brand-700 hover:bg-brand-50 transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Link
            href="/kontributor.html"
            className="hidden md:flex items-center gap-2 bg-gold-500 hover:bg-gold-600 text-gray-900 font-bold text-sm px-4 py-2 rounded-lg transition-colors shadow-sm"
          >
            Kirim Tulisan
          </Link>
        </div>
      </div>
    </header>
  );
}
`,

  'components/Footer.js': `import Link from 'next/link';
import AdBanner from './AdBanner';

export default function Footer({ ads = [] }) {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <AdBanner position="footer-rect" ads={ads} className="mb-4 rounded-lg overflow-hidden" />
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <h4 className="text-lg font-extrabold text-white mb-2">
              Info<span className="text-brand-400">Pesantren</span>
              <span className="text-gold-400">.online</span>
            </h4>
            <p className="text-sm text-gray-400 max-w-md leading-relaxed">
              Menyajikan informasi terkini seputar dunia pesantren: berita, program pendidikan,
              khazanah keislaman, profil tokoh, dan agenda kegiatan.
            </p>
          </div>
          <div>
            <h5 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Menu</h5>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="text-gray-400 hover:text-gold-400">Beranda</Link></li>
              <li><Link href="/berita" className="text-gray-400 hover:text-gold-400">Berita</Link></li>
              <li><Link href="/pesantren" className="text-gray-400 hover:text-gold-400">Pesantren</Link></li>
              <li><Link href="/tentang.html" className="text-gray-400 hover:text-gold-400">Tentang Kami</Link></li>
            </ul>
          </div>
          <div>
            <h5 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Kontak</h5>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>redaksi@infopesantren.online</li>
              <li>infopesantren.online</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-10 pt-6 text-xs text-gray-500 text-center">
          © 2026 InfoPesantren. Semua hak dilindungi.
        </div>
      </div>
    </footer>
  );
}
`,

  'app/page.js': `import { getHomeData, formatTanggal, FALLBACK_IMG } from '@/lib/api';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AdBanner from '@/components/AdBanner';
import BeritaCard from '@/components/BeritaCard';
import Link from 'next/link';

export const revalidate = 60;

export default async function HomePage() {
  const data = await getHomeData();
  const featured = data.featured || [];
  const latestBerita = data.latestBerita || [];
  const hero = featured[0];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <AdBanner position="header" ads={data.ads} className="mb-8 rounded-lg overflow-hidden shadow-sm" />

          {hero && (
            <div className="relative mb-8 rounded-2xl overflow-hidden bg-gray-900 h-[400px] md:h-[500px] shadow-xl">
              <img
                src={hero.image_url || FALLBACK_IMG}
                alt={hero.title}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-gold-500 text-gray-900 mb-4">
                  {hero.category || 'Berita'}
                </span>
                <h2 className="text-lg md:text-4xl font-bold text-white leading-tight mb-3 max-w-3xl">
                  <Link href={'/berita/' + hero.slug}>{hero.title}</Link>
                </h2>
                <p className="text-gray-300 text-xs md:text-base max-w-2xl line-clamp-2 mb-4">
                  {hero.summary}
                </p>
                <span className="text-sm text-gray-400">{formatTanggal(hero.published_at)}</span>
              </div>
            </div>
          )}

          <div className="mb-12">
            <div className="flex items-center gap-2 mb-5">
              <h2 className="text-xl font-bold text-gray-900">Berita Terbaru</h2>
              <div className="flex-1 h-px bg-gray-200" />
              <Link href="/berita" className="text-xs font-semibold text-brand-700">Lihat Semua →</Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {latestBerita.map((item) => (
                <BeritaCard key={item.id} item={item} section="berita" />
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer ads={data.ads} />
    </div>
  );
}
`
};

for (const [filePath, content] of Object.entries(files)) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Dibuat:', filePath);
}
console.log('SEMUA FILE STEP 2 BERHASIL DIBUAT!');