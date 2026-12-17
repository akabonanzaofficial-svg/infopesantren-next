const fs = require('fs');
const path = require('path');

const files = {
  // Perbaiki next.config agar warning eslint <img> tidak memblokir build Vercel
  'next.config.mjs': `/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
`,

  // Helper konten & sanitasi
  'lib/content.js': `import sanitizeHtml from 'sanitize-html';

export const SECTIONS = {
  berita: { title: 'Berita', desc: 'Kabar terkini seputar pesantren Indonesia' },
  program: { title: 'Program', desc: 'Program pendidikan dan kegiatan pesantren' },
  khazanah: { title: 'Khazanah', desc: 'Artikel keislaman, kitab, dan tafsir' },
  tokoh: { title: 'Tokoh', desc: 'Profil kiai, ulama, dan santri berprestasi' },
  pesantren: { title: 'Pesantren', desc: 'Direktori dan profil pesantren di Indonesia' },
  agenda: { title: 'Agenda', desc: 'Kalender kegiatan pesantren' },
};

export function sanitizeHTML(html) {
  if (!html) return '';
  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'iframe', 'h1', 'h2', 'del', 'ins']),
    allowedAttributes: {
      '*': ['class', 'style'],
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
      iframe: ['src', 'width', 'height', 'frameborder', 'allowfullscreen'],
    },
  });
}

export function injectReadAlso(htmlContent, relatedItems) {
  if (!htmlContent || !relatedItems || relatedItems.length === 0) return htmlContent;

  const rel = relatedItems[0];
  const box =
    '<div class="my-6 bg-brand-50 rounded-lg border-l-4 border-brand-500 p-4 not-prose">' +
    '<span class="text-[10px] font-bold text-brand-700 uppercase tracking-widest block mb-1">Baca Juga</span>' +
    '<a href="/' + rel.section + '/' + rel.slug + '" class="text-base md:text-lg font-bold text-gray-900 hover:text-brand-700 leading-snug">' +
    (rel.title || 'Artikel Lainnya') +
    '</a></div>';

  const parts = htmlContent.split('</p>');
  if (parts.length < 3) {
    return htmlContent + box;
  }

  return parts[0] + '</p>' + parts[1] + '</p>' + box + parts.slice(2).join('</p>');
}
`,

  // Kartu artikel generik untuk semua section
  'components/BeritaCard.js': `import Link from 'next/link';
import { formatTanggal, FALLBACK_IMG } from '@/lib/api';

export default function BeritaCard({ item, section = 'berita' }) {
  const img = item.image_url || FALLBACK_IMG;
  const href = '/' + section + '/' + item.slug;

  let subtitle = item.summary || '';
  if (section === 'pesantren' && item.alamat) subtitle = item.alamat;
  if (section === 'tokoh' && item.summary) subtitle = item.summary;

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

  // Tombol share (client component)
  'components/ShareButtons.js': `'use client';

import { useState } from 'react';

export default function ShareButtons({ title }) {
  const [copied, setCopied] = useState(false);

  function getUrl() {
    if (typeof window !== 'undefined') return window.location.href;
    return '';
  }

  function shareWhatsApp() {
    const url = getUrl();
    window.open('https://api.whatsapp.com/send?text=' + encodeURIComponent(title + ' - ' + url), '_blank');
  }

  function shareFacebook() {
    const url = getUrl();
    window.open('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url), '_blank');
  }

  function copyLink() {
    const url = getUrl();
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-3 pt-6 mt-6 border-t border-gray-200">
      <span className="text-sm font-semibold text-gray-600 mr-2">Bagikan:</span>
      <button
        onClick={shareWhatsApp}
        className="px-4 py-2 rounded-lg bg-[#25D366] text-white text-sm font-bold hover:opacity-90"
      >
        WhatsApp
      </button>
      <button
        onClick={shareFacebook}
        className="px-4 py-2 rounded-lg bg-[#1877F2] text-white text-sm font-bold hover:opacity-90"
      >
        Facebook
      </button>
      <button
        onClick={copyLink}
        className="px-4 py-2 rounded-lg bg-gray-800 text-white text-sm font-bold hover:bg-gray-900"
      >
        {copied ? 'Tersalin!' : 'Salin Link'}
      </button>
    </div>
  );
}
`,

  // Halaman daftar kategori: /berita, /pesantren, /program, dll
  'app/[section]/page.js': `import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getSectionData } from '@/lib/api';
import { SECTIONS } from '@/lib/content';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AdBanner from '@/components/AdBanner';
import BeritaCard from '@/components/BeritaCard';

export const revalidate = 60;
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(SECTIONS).map((section) => ({ section }));
}

export async function generateMetadata({ params }) {
  const { section } = await params;
  const config = SECTIONS[section];
  if (!config) return { title: 'Tidak ditemukan' };

  const url = 'https://infopesantren.online/' + section;
  return {
    title: config.title,
    description: config.desc,
    alternates: { canonical: url },
    openGraph: {
      title: config.title + ' — InfoPesantren.online',
      description: config.desc,
      url,
      type: 'website',
    },
  };
}

export default async function SectionPage({ params, searchParams }) {
  const { section } = await params;
  const sp = await searchParams;
  const config = SECTIONS[section];
  if (!config) notFound();

  const page = Math.max(parseInt(sp.page) || 1, 1);
  const data = await getSectionData(section, page, 12);
  const items = data.items || [];
  const ads = data.ads || [];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="mb-8 pb-6 border-b-2 border-gold-400">
            <h1 className="text-3xl font-extrabold text-gray-900">{config.title}</h1>
            <p className="text-gray-500 mt-1">{config.desc}</p>
            <p className="text-sm text-gray-400 mt-2">{data.total} entri ditemukan</p>
          </div>

          <AdBanner position="header" ads={ads} className="mb-8 rounded-lg overflow-hidden shadow-sm" />

          {items.length === 0 ? (
            <div className="text-center py-16 text-gray-500 bg-white rounded-xl border">
              Belum ada konten di kategori ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {items.map((item) => (
                <BeritaCard key={item.id} item={item} section={section} />
              ))}
            </div>
          )}

          {data.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-10">
              {page > 1 && (
                <Link
                  href={'/' + section + '?page=' + (page - 1)}
                  className="px-4 py-2 bg-white border rounded-lg text-sm font-semibold hover:bg-brand-50"
                >
                  ← Sebelumnya
                </Link>
              )}
              <span className="text-sm text-gray-600">
                Halaman {page} dari {data.totalPages}
              </span>
              {page < data.totalPages && (
                <Link
                  href={'/' + section + '?page=' + (page + 1)}
                  className="px-4 py-2 bg-white border rounded-lg text-sm font-semibold hover:bg-brand-50"
                >
                  Berikutnya →
                </Link>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer ads={ads} />
    </div>
  );
}
`,

  // Halaman detail artikel: /berita/slug, /pesantren/slug, dll
  'app/[section]/[slug]/page.js': `import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getArticle, formatTanggal, FALLBACK_IMG } from '@/lib/api';
import { SECTIONS, sanitizeHTML, injectReadAlso } from '@/lib/content';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AdBanner from '@/components/AdBanner';
import BeritaCard from '@/components/BeritaCard';
import ShareButtons from '@/components/ShareButtons';

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { section, slug } = await params;
  try {
    const data = await getArticle(section, slug);
    const item = data.item;
    const url = 'https://infopesantren.online/' + section + '/' + item.slug;
    const desc = item.summary || item.title;

    return {
      title: item.title,
      description: desc,
      alternates: { canonical: url },
      openGraph: {
        title: item.title,
        description: desc,
        url,
        type: 'article',
        publishedTime: item.published_at,
        modifiedTime: item.published_at,
        images: item.image_url ? [{ url: item.image_url, alt: item.image_alt || item.title }] : [],
      },
      twitter: {
        card: 'summary_large_image',
        title: item.title,
        description: desc,
        images: item.image_url ? [item.image_url] : [],
      },
    };
  } catch {
    return { title: 'Artikel tidak ditemukan' };
  }
}

export default async function ArticlePage({ params }) {
  const { section, slug } = await params;
  const config = SECTIONS[section];
  if (!config) notFound();

  let data;
  try {
    data = await getArticle(section, slug);
  } catch {
    notFound();
  }

  const item = data.item;
  const related = data.related || [];
  const ads = data.ads || [];

  const rawContent = item.content || item.description || item.bio || '';
  const cleanHTML = sanitizeHTML(rawContent);
  const finalHTML = injectReadAlso(cleanHTML, related);

  const schema = {
    '@context': 'https://schema.org',
    '@type': section === 'berita' || section === 'khazanah' ? 'NewsArticle' : 'Article',
    headline: item.title,
    image: [item.image_url || FALLBACK_IMG],
    datePublished: item.published_at,
    dateModified: item.published_at,
    author: {
      '@type': 'Person',
      name: item.author || 'Redaksi InfoPesantren',
    },
    publisher: {
      '@type': 'Organization',
      name: 'InfoPesantren.online',
      logo: {
        '@type': 'ImageObject',
        url: 'https://infopesantren.online/favicon.png',
      },
    },
    description: item.summary || item.title,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': 'https://infopesantren.online/' + section + '/' + item.slug,
    },
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <nav className="text-sm text-gray-500 mb-4">
            <Link href="/" className="hover:text-brand-700">Beranda</Link>
            <span className="mx-2">/</span>
            <Link href={'/' + section} className="hover:text-brand-700">{config.title}</Link>
            <span className="mx-2">/</span>
            <span className="text-gray-400">{item.title}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <article className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-5 md:p-10">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-brand-700 text-white mb-4">
                {item.category || config.title}
              </span>

              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight mb-4">
                {item.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-6 pb-6 border-b border-gray-200">
                <span className="font-semibold text-gray-700">
                  {item.author || 'Redaksi InfoPesantren'}
                </span>
                <span>{formatTanggal(item.published_at, { hour: '2-digit', minute: '2-digit' })}</span>
              </div>

              {item.image_url && (
                <div className="mb-8">
                  <div className="rounded-xl overflow-hidden bg-gray-200 shadow">
                    <img
                      src={item.image_url}
                      alt={item.image_alt || item.title}
                      className="w-full h-auto object-cover"
                    />
                  </div>
                  {item.image_alt && (
                    <p className="text-sm text-gray-500 mt-2 text-center">{item.image_alt}</p>
                  )}
                </div>
              )}

              {section === 'pesantren' && (item.alamat || item.tahun_berdiri || item.pendiri || item.pimpinan || item.jumlah_santri || item.program_unggulan || item.website_url || item.telepon || item.medsos_url) && (
                <div className="bg-brand-50 border border-brand-100 rounded-xl p-5 mb-8">
                  <h3 className="font-bold text-brand-800 text-lg mb-4">Informasi Pesantren</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    {item.alamat && (
                      <div><span className="block text-xs text-gray-500 uppercase">Alamat</span><span className="font-medium text-gray-900">{item.alamat}</span></div>
                    )}
                    {item.tahun_berdiri && (
                      <div><span className="block text-xs text-gray-500 uppercase">Tahun Berdiri</span><span className="font-medium text-gray-900">{item.tahun_berdiri}</span></div>
                    )}
                    {item.pendiri && (
                      <div><span className="block text-xs text-gray-500 uppercase">Pendiri</span><span className="font-medium text-gray-900">{item.pendiri}</span></div>
                    )}
                    {item.pimpinan && (
                      <div><span className="block text-xs text-gray-500 uppercase">Pimpinan</span><span className="font-medium text-gray-900">{item.pimpinan}</span></div>
                    )}
                    {item.jumlah_santri && (
                      <div><span className="block text-xs text-gray-500 uppercase">Jumlah Santri</span><span className="font-medium text-gray-900">{item.jumlah_santri}</span></div>
                    )}
                    {item.program_unggulan && (
                      <div><span className="block text-xs text-gray-500 uppercase">Program Unggulan</span><span className="font-medium text-gray-900">{item.program_unggulan}</span></div>
                    )}
                  </div>
                  {(item.website_url || item.telepon || item.medsos_url) && (
                    <div className="flex flex-wrap gap-3 mt-5 pt-4 border-t border-brand-200">
                      {item.website_url && (
                        <a href={item.website_url} target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-white border rounded-lg text-sm font-medium hover:border-brand-500">
                          Website
                        </a>
                      )}
                      {item.telepon && (
                        <a href={item.telepon.startsWith('0') ? 'https://wa.me/62' + item.telepon.slice(1) : 'tel:' + item.telepon} target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-white border rounded-lg text-sm font-medium hover:border-green-500">
                          Hubungi
                        </a>
                      )}
                      {item.medsos_url && (
                        <a href={item.medsos_url} target="_blank" rel="noopener noreferrer" className="px-4 py-2 bg-white border rounded-lg text-sm font-medium hover:border-pink-500">
                          Media Sosial
                        </a>
                      )}
                    </div>
                  )}
                </div>
              )}

              <AdBanner position="in-article" ads={ads} className="mb-6 rounded-lg overflow-hidden" />

              <div
                className="article-body text-gray-700 text-lg leading-relaxed space-y-4 mb-8"
                dangerouslySetInnerHTML={{ __html: finalHTML }}
              />

              <AdBanner position="footer-rect" ads={ads} className="mb-6 rounded-lg overflow-hidden" />

              <ShareButtons title={item.title} />
            </article>

            <aside className="space-y-8">
              <AdBanner position="sidebar" ads={ads} className="rounded-lg overflow-hidden shadow-sm" />

              {related.length > 0 && (
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Terkait</h3>
                  <div className="grid grid-cols-1 gap-4">
                    {related.map((r) => (
                      <BeritaCard key={r.id} item={r} section={section} />
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </main>

      <Footer ads={ads} />
    </div>
  );
}
`,

  // Halaman pencarian SSR: /cari?q=...
  'app/cari/page.js': `import Link from 'next/link';
import { searchArticles } from '@/lib/api';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Pencarian',
  robots: { index: false, follow: true },
};

export default async function CariPage({ searchParams }) {
  const sp = await searchParams;
  const q = (sp.q || '').trim();
  const results = q ? await searchArticles(q) : [];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Pencarian</h1>

          <form action="/cari" method="GET" className="flex gap-2 mb-8">
            <input
              type="text"
              name="q"
              defaultValue={q}
              placeholder="Cari berita, pesantren, tokoh..."
              className="flex-1 px-4 py-2 border rounded-lg bg-white"
            />
            <button type="submit" className="px-5 py-2 bg-brand-600 text-white font-bold rounded-lg">
              Cari
            </button>
          </form>

          {q && (
            <p className="text-gray-500 mb-6">
              Hasil untuk <strong className="text-brand-700">&quot;{q}&quot;</strong>: {results.length} hasil
            </p>
          )}

          <div className="space-y-4">
            {results.map((item) => (
              <Link
                key={item.section + '-' + item.id}
                href={'/' + item.section + '/' + item.slug}
                className="block bg-white rounded-xl border p-5 hover:border-brand-300 hover:shadow"
              >
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-brand-700 bg-brand-50 px-2 py-0.5 rounded mb-2">
                  {item.section}
                </span>
                <h3 className="text-lg font-bold text-gray-900 mb-1">{item.title}</h3>
                <p className="text-sm text-gray-500 line-clamp-2">{item.summary}</p>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <Footer ads={[]} />
    </div>
  );
}
`,

  // Sitemap utama dinamis
  'app/sitemap.xml/route.js': `import { getSlugs } from '@/lib/api';

export const revalidate = 3600;

export async function GET() {
  const base = 'https://infopesantren.online';
  let items = [];
  try {
    items = await getSlugs();
  } catch {}

  const sections = ['berita', 'program', 'khazanah', 'tokoh', 'pesantren', 'agenda'];

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\\n';

  xml += '  <url><loc>' + base + '/</loc><changefreq>hourly</changefreq><priority>1.0</priority></url>\\n';

  for (const s of sections) {
    xml += '  <url><loc>' + base + '/' + s + '</loc><changefreq>hourly</changefreq><priority>0.8</priority></url>\\n';
  }

  for (const it of items) {
    if (!it.section || !it.slug) continue;
    const lastmod = it.published_at ? new Date(it.published_at).toISOString() : undefined;
    xml += '  <url><loc>' + base + '/' + it.section + '/' + it.slug + '</loc>';
    if (lastmod) xml += '<lastmod>' + lastmod + '</lastmod>';
    xml += '<changefreq>daily</changefreq><priority>0.7</priority></url>\\n';
  }

  xml += '</urlset>';

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
`,

  // News Sitemap dinamis (hanya artikel 48 jam terakhir)
  'app/sitemap-news.xml/route.js': `import { getSlugs } from '@/lib/api';

export const revalidate = 600;

export async function GET() {
  const base = 'https://infopesantren.online';
  let items = [];
  try {
    items = await getSlugs();
  } catch {}

  const now = Date.now();
  const cutoff = 48 * 60 * 60 * 1000;

  const recent = items
    .filter((it) => {
      if (!it.published_at) return false;
      const t = new Date(it.published_at).getTime();
      return !isNaN(t) && now - t <= cutoff;
    })
    .slice(0, 1000);

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\\n';

  for (const it of recent) {
    if (!it.section || !it.slug) continue;
    const iso = new Date(it.published_at).toISOString();
    xml += '  <url>\\n';
    xml += '    <loc>' + base + '/' + it.section + '/' + it.slug + '</loc>\\n';
    xml += '    <news:news>\\n';
    xml += '      <news:publication>\\n';
    xml += '        <news:name>InfoPesantren.online</news:name>\\n';
    xml += '        <news:language>id</news:language>\\n';
    xml += '      </news:publication>\\n';
    xml += '      <news:publication_date>' + iso + '</news:publication_date>\\n';
    xml += '      <news:title><![CDATA[' + (it.title || '') + ']]></news:title>\\n';
    xml += '    </news:news>\\n';
    xml += '  </url>\\n';
  }

  xml += '</urlset>';

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=600',
    },
  });
}
`,

  // Robots.txt dinamis
  'app/robots.txt/route.js': `export function GET() {
  const body = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin.html',
    'Disallow: /api/',
    'Disallow: /kontributor.html',
    '',
    'Sitemap: https://infopesantren.online/sitemap.xml',
    'Sitemap: https://infopesantren.online/sitemap-news.xml',
  ].join('\\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
`
};

for (const [filePath, content] of Object.entries(files)) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Dibuat/Diperbarui:', filePath);
}
console.log('SEMUA FILE STEP 3 BERHASIL DIBUAT!');