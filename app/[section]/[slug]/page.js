import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getArticle, formatTanggal, FALLBACK_IMG } from '@/lib/api';
import { SECTIONS, sanitizeHTML, injectReadAlso } from '@/lib/content';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AdBanner from '@/components/AdBanner';
import BeritaCard from '@/components/BeritaCard';
import ShareButtons from '@/components/ShareButtons';
import SafeImage from '@/components/SafeImage';
import ArticleBody from '@/components/ArticleBody';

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
        images: item.image_url
          ? [{ url: item.image_url, alt: item.image_alt || item.title }]
          : [{ url: FALLBACK_IMG, alt: item.title }],
      },
      twitter: {
        card: 'summary_large_image',
        title: item.title,
        description: desc,
        images: item.image_url ? [item.image_url] : [FALLBACK_IMG],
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
            <Link href="/" className="hover:text-brand-700">
              Beranda
            </Link>
            <span className="mx-2">/</span>
            <Link href={'/' + section} className="hover:text-brand-700">
              {config.title}
            </Link>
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
                <span>
                  {formatTanggal(item.published_at, { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              {item.image_url && (
                <div className="mb-8">
                  <div className="rounded-xl overflow-hidden bg-gray-200 shadow">
                    <SafeImage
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

              {section === 'pesantren' &&
                (item.alamat ||
                  item.tahun_berdiri ||
                  item.pendiri ||
                  item.pimpinan ||
                  item.jumlah_santri ||
                  item.program_unggulan ||
                  item.website_url ||
                  item.telepon ||
                  item.medsos_url) && (
                  <div className="bg-brand-50 border border-brand-100 rounded-xl p-5 mb-8">
                    <h3 className="font-bold text-brand-800 text-lg mb-4">
                      Informasi Pesantren
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      {item.alamat && (
                        <div>
                          <span className="block text-xs text-gray-500 uppercase">Alamat</span>
                          <span className="font-medium text-gray-900">{item.alamat}</span>
                        </div>
                      )}
                      {item.tahun_berdiri && (
                        <div>
                          <span className="block text-xs text-gray-500 uppercase">
                            Tahun Berdiri
                          </span>
                          <span className="font-medium text-gray-900">{item.tahun_berdiri}</span>
                        </div>
                      )}
                      {item.pendiri && (
                        <div>
                          <span className="block text-xs text-gray-500 uppercase">Pendiri</span>
                          <span className="font-medium text-gray-900">{item.pendiri}</span>
                        </div>
                      )}
                      {item.pimpinan && (
                        <div>
                          <span className="block text-xs text-gray-500 uppercase">Pimpinan</span>
                          <span className="font-medium text-gray-900">{item.pimpinan}</span>
                        </div>
                      )}
                      {item.jumlah_santri && (
                        <div>
                          <span className="block text-xs text-gray-500 uppercase">
                            Jumlah Santri
                          </span>
                          <span className="font-medium text-gray-900">
                            {item.jumlah_santri}
                          </span>
                        </div>
                      )}
                      {item.program_unggulan && (
                        <div>
                          <span className="block text-xs text-gray-500 uppercase">
                            Program Unggulan
                          </span>
                          <span className="font-medium text-gray-900">
                            {item.program_unggulan}
                          </span>
                        </div>
                      )}
                    </div>
                    {(item.website_url || item.telepon || item.medsos_url) && (
                      <div className="flex flex-wrap gap-3 mt-5 pt-4 border-t border-brand-200">
                        {item.website_url && (
                          <a
                            href={item.website_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-white border rounded-lg text-sm font-medium hover:border-brand-500"
                          >
                            Website
                          </a>
                        )}
                        {item.telepon && (
                          <a
                            href={
                              item.telepon.startsWith('0')
                                ? 'https://wa.me/62' + item.telepon.slice(1)
                                : 'tel:' + item.telepon
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-white border rounded-lg text-sm font-medium hover:border-green-500"
                          >
                            Hubungi
                          </a>
                        )}
                        {item.medsos_url && (
                          <a
                            href={item.medsos_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-white border rounded-lg text-sm font-medium hover:border-pink-500"
                          >
                            Media Sosial
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                )}

              <AdBanner position="in-article" ads={ads} className="mb-6 rounded-lg overflow-hidden" />

              <ArticleBody
                className="article-body text-gray-700 text-lg leading-relaxed space-y-4 mb-8"
                html={finalHTML}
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
