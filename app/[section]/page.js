import Link from 'next/link';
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
