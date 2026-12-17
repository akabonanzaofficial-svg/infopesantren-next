import { getSlugs } from '@/lib/api';

export const revalidate = 3600;

export async function GET() {
  const base = 'https://infopesantren.online';
  let items = [];
  try {
    items = await getSlugs();
  } catch {}

  const sections = ['berita', 'program', 'khazanah', 'tokoh', 'pesantren', 'agenda'];

  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';

  xml += '  <url><loc>' + base + '/</loc><changefreq>hourly</changefreq><priority>1.0</priority></url>\n';

  for (const s of sections) {
    xml += '  <url><loc>' + base + '/' + s + '</loc><changefreq>hourly</changefreq><priority>0.8</priority></url>\n';
  }

  for (const it of items) {
    if (!it.section || !it.slug) continue;
    const lastmod = it.published_at ? new Date(it.published_at).toISOString() : undefined;
    xml += '  <url><loc>' + base + '/' + it.section + '/' + it.slug + '</loc>';
    if (lastmod) xml += '<lastmod>' + lastmod + '</lastmod>';
    xml += '<changefreq>daily</changefreq><priority>0.7</priority></url>\n';
  }

  xml += '</urlset>';

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
