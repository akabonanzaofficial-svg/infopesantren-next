import Link from 'next/link';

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
