const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'https://infopesantren-api.akabonanza-official.workers.dev';

async function apiGet(pathUrl, revalidate = 60) {
  const res = await fetch(API_BASE + pathUrl, { next: { revalidate } });
  if (!res.ok) throw new Error('API ' + pathUrl + ' gagal: ' + res.status);
  const json = await res.json();
  if (!json.success) throw new Error(json.error || 'API error');
  return json.data;
}

export async function getHomeData() {
  return apiGet('/api/next/home', 60);
}

export async function getSectionData(section, page = 1, limit = 12) {
  return apiGet('/api/next/section?section=' + section + '&page=' + page + '&limit=' + limit, 60);
}

export async function getArticle(section, slug) {
  return apiGet('/api/next/article?section=' + section + '&slug=' + encodeURIComponent(slug), 60);
}

export async function getSlugs() {
  return apiGet('/api/next/slugs', 300);
}

export async function searchArticles(q) {
  return apiGet('/api/next/search?q=' + encodeURIComponent(q), 30);
}

export function formatTanggal(iso, opts = {}) {
  if (!iso) return '-';
  try {
    return new Date(iso).toLocaleDateString('id-ID', {
      day: 'numeric', month: 'long', year: 'numeric', ...opts,
    });
  } catch {
    return '-';
  }
}

export const FALLBACK_IMG =
  'https://images.pexels.com/photos/7222432/pexels-photo-7222432.jpeg?auto=compress&w=800';
