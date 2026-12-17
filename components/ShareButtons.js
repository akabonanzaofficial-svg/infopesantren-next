'use client';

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
