import Link from 'next/link';
import { Clock } from 'lucide-react';
import { formatTanggal } from '@/lib/api';
import SafeImage from './SafeImage';

export default function BeritaCard({ item, section = 'berita', variant = 'default' }) {
  const href = '/' + section + '/' + item.slug;

  if (variant === 'compact') {
    return (
      <Link
        href={href}
        className="group flex gap-3 p-3 rounded-lg bg-white hover:bg-brand-50 transition-colors border-b border-gray-100 last:border-0"
      >
        <div className="w-20 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-gray-200">
          <SafeImage
            src={item.image_url}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-[10px] font-semibold text-brand-700 uppercase tracking-wider">
            {item.category || section}
          </span>
          <h4 className="text-sm font-semibold text-gray-900 mt-0.5 line-clamp-2 leading-snug group-hover:text-brand-700 transition-colors">
            {item.title}
          </h4>
          <div className="flex items-center gap-2 mt-1.5 text-[10px] text-gray-400">
            <span>{formatTanggal(item.published_at)}</span>
          </div>
        </div>
      </Link>
    );
  }

  let subtitle = item.summary || '';
  if (section === 'pesantren' && item.alamat) subtitle = item.alamat;

  return (
    <Link
      href={href}
      className="group bg-white rounded-xl overflow-hidden border border-gray-100 hover:border-brand-200 hover:shadow-lg transition-all duration-300 block"
    >
      <div className="relative h-48 overflow-hidden bg-gray-200">
        <SafeImage
          src={item.image_url}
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
          <span className="text-xs text-gray-400 flex items-center gap-1">
            <Clock className="w-3 h-3" /> {formatTanggal(item.published_at)}
          </span>
          <span className="text-xs font-semibold text-brand-700 opacity-0 group-hover:opacity-100 transition-opacity">
            Baca →
          </span>
        </div>
      </div>
    </Link>
  );
}
