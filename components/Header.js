'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BookOpen, PenLine, Search, Menu, X } from 'lucide-react';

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
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  function submitSearch(e) {
    if (e.key === 'Enter' && query.trim()) {
      router.push('/cari?q=' + encodeURIComponent(query.trim()));
      setSearchOpen(false);
      setQuery('');
    }
  }

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-brand-600 to-brand-800 p-2 rounded-lg shadow-md">
              <BookOpen className="w-6 h-6 text-gold-300" />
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
            {NAV_ITEMS.map((item) => {
              const active = item.path === '/' ? pathname === '/' : pathname.startsWith(item.path);
              return (
                <Link
                  key={item.key}
                  href={item.path}
                  className={
                    'px-3 py-1.5 rounded-md text-sm font-medium transition-colors ' +
                    (active
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-gray-600 hover:text-brand-700 hover:bg-brand-50')
                  }
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1">
            <Link
              href="/kontributor.html"
              className="hidden md:flex items-center gap-2 bg-gold-500 hover:bg-gold-600 text-gray-900 font-bold text-sm px-4 py-2 rounded-lg transition-colors mr-2 shadow-sm"
            >
              <PenLine className="w-4 h-4" /> Kirim Tulisan
            </Link>

            <button
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Cari"
              className="p-2 rounded-md text-gray-500 hover:text-brand-700 hover:bg-brand-50 transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Menu"
              className="md:hidden p-2 rounded-md text-gray-500 hover:text-brand-700 hover:bg-brand-50 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-gray-100 bg-brand-50 px-4 py-3">
          <div className="max-w-7xl mx-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={submitSearch}
                placeholder="Cari berita, program, khazanah, tokoh... lalu tekan Enter"
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>
        </div>
      )}

      {mobileOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white">
          <div className="px-4 py-3 space-y-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.key}
                href={item.path}
                onClick={() => setMobileOpen(false)}
                className="block w-full px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:bg-brand-50"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/kontributor.html"
              className="block w-full text-center bg-gold-500 hover:bg-gold-600 text-gray-900 font-bold text-sm px-3 py-2.5 rounded-md mt-3"
            >
              Kirim Tulisan Anda
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
