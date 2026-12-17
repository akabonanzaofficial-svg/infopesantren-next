import Link from 'next/link';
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
