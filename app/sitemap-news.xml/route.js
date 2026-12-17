import { getSlugs } from '@/lib/api';

export const revalidate = 600;

export async function GET() {
  const base = 'https://infopesantren.online';
  let items = [];
  try {
    items = await getSlugs();
  } catch {}

  const now = Date.now();
  const cutoff = 48 * 60 * 60 * 1000;

  const recent = items
    .filter((it) => {
      if (!it.published_at) return false;
      const t = new Date(it.published_at).getTime();
      return !isNaN(t) && now - t <= cutoff;
    })
    .slice(0, 1000);

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">\n';

  for (const it of recent) {
    if (!it.section || !it.slug) continue;
    const iso = new Date(it.published_at).toISOString();
    xml += '  <url>\n';
    xml += '    <loc>' + base + '/' + it.section + '/' + it.slug + '</loc>\n';
    xml += '    <news:news>\n';
    xml += '      <news:publication>\n';
    xml += '        <news:name>InfoPesantren.online</news:name>\n';
    xml += '        <news:language>id</news:language>\n';
    xml += '      </news:publication>\n';
    xml += '      <news:publication_date>' + iso + '</news:publication_date>\n';
    xml += '      <news:title><![CDATA[' + (it.title || '') + ']]></news:title>\n';
    xml += '    </news:news>\n';
    xml += '  </url>\n';
  }

  xml += '</urlset>';

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=600',
    },
  });
}
