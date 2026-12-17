export function GET() {
  const body = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin.html',
    'Disallow: /api/',
    'Disallow: /kontributor.html',
    '',
    'Sitemap: https://infopesantren.online/sitemap.xml',
    'Sitemap: https://infopesantren.online/sitemap-news.xml',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
