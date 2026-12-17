import Link from 'next/link';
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
