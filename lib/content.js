import sanitizeHtml from 'sanitize-html';

export const SECTIONS = {
  berita: { title: 'Berita', desc: 'Kabar terkini seputar pesantren Indonesia' },
  program: { title: 'Program', desc: 'Program pendidikan dan kegiatan pesantren' },
  khazanah: { title: 'Khazanah', desc: 'Artikel keislaman, kitab, dan tafsir' },
  tokoh: { title: 'Tokoh', desc: 'Profil kiai, ulama, dan santri berprestasi' },
  pesantren: { title: 'Pesantren', desc: 'Direktori dan profil pesantren di Indonesia' },
  agenda: { title: 'Agenda', desc: 'Kalender kegiatan pesantren' },
};

export function sanitizeHTML(html) {
  if (!html) return '';
  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'iframe', 'h1', 'h2', 'del', 'ins']),
    allowedAttributes: {
      '*': ['class', 'style'],
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading', 'decoding', 'referrerpolicy'],
      iframe: ['src', 'width', 'height', 'frameborder', 'allowfullscreen'],
    },
    transformTags: {
      img: (tagName, attribs) => {
        let src = attribs.src || '';
        // Upgrade http -> https agar tidak diblokir mixed content
        if (src.startsWith('http://')) {
          src = 'https://' + src.slice('http://'.length);
        }
        return {
          tagName: 'img',
          attribs: {
            ...attribs,
            src,
            referrerpolicy: 'no-referrer',
            loading: 'lazy',
            decoding: 'async',
          },
        };
      },
    },
  });
}

export function injectReadAlso(htmlContent, relatedItems) {
  if (!htmlContent || !relatedItems || relatedItems.length === 0) return htmlContent;

  const rel = relatedItems[0];
  const box =
    '<div class="my-6 bg-brand-50 rounded-lg border-l-4 border-brand-500 p-4 not-prose">' +
    '<span class="text-[10px] font-bold text-brand-700 uppercase tracking-widest block mb-1">Baca Juga</span>' +
    '<a href="/' + rel.section + '/' + rel.slug + '" class="text-base md:text-lg font-bold text-gray-900 hover:text-brand-700 leading-snug">' +
    (rel.title || 'Artikel Lainnya') +
    '</a></div>';

  const parts = htmlContent.split('</p>');
  if (parts.length < 3) {
    return htmlContent + box;
  }

  return parts[0] + '</p>' + parts[1] + '</p>' + box + parts.slice(2).join('</p>');
}
