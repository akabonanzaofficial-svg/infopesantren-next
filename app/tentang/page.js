import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getHomeData } from '@/lib/api';

export const metadata = {
  title: 'Tentang Kami',
  description:
    'InfoPesantren.online adalah portal informasi dan berita pesantren Indonesia yang berkolaborasi dengan Serikat Ekonomi Pesantren (SEP).',
  alternates: { canonical: 'https://infopesantren.online/tentang' },
};

export const revalidate = 3600;

export default async function TentangPage() {
  let ads = [];
  try {
    const data = await getHomeData();
    ads = data.ads || [];
  } catch {}

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />
      <main className="flex-1">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-10">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-brand-700 text-white mb-4">
              Tentang Kami
            </span>
            <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">
              InfoPesantren.online
            </h1>
            <p className="text-lg text-gray-600 leading-relaxed mb-6">
              <strong>InfoPesantren.online</strong> adalah portal berita dan informasi yang
              berfokus pada dunia pesantren di Indonesia. Kami menghadirkan berita terkini,
              khazanah keislaman, profil ulama dan tokoh, direktori pesantren, program
              pendidikan, serta agenda kegiatan pesantren.
            </p>

            <h2 className="text-xl font-bold text-gray-900 mt-8 mb-3">Visi</h2>
            <p className="text-gray-700 leading-relaxed">
              Menjadi rujukan informasi pesantren yang kredibel, cepat, dan bermanfaat bagi
              santri, pengasuh, pengelola pesantren, serta masyarakat luas.
            </p>

            <h2 className="text-xl font-bold text-gray-900 mt-8 mb-3">Misi</h2>
            <ul className="list-disc pl-6 space-y-2 text-gray-700">
              <li>Menyajikan berita pesantren secara faktual dan berimbang.</li>
              <li>Mendukung kemandirian dan pengembangan ekonomi pesantren, termasuk melalui kolaborasi dengan Serikat Ekonomi Pesantren (SEP).</li>
              <li>Menyediakan direktori dan profil pesantren yang akurat.</li>
              <li>Menyebarkan nilai-nilai khazanah keislaman yang moderat dan rahmatan lil alamin.</li>
            </ul>

            <h2 className="text-xl font-bold text-gray-900 mt-8 mb-3">Redaksi & Kontak</h2>
            <p className="text-gray-700 leading-relaxed mb-2">
              Email Redaksi: <a href="mailto:redaksi@infopesantren.online" className="text-brand-700 underline">redaksi@infopesantren.online</a>
            </p>
            <p className="text-gray-700 leading-relaxed mb-6">
              Ingin mengirim tulisan atau rilis berita? Silakan kunjungi halaman{' '}
              <a href="/kontributor.html" className="text-brand-700 underline font-semibold">Kirim Tulisan</a>.
            </p>
          </div>
        </div>
      </main>
      <Footer ads={ads} />
    </div>
  );
}
