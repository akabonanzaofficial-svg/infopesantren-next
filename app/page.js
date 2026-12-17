import Link from 'next/link';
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
