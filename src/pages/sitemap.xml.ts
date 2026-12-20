import { getBlogPosts, getContentPages } from '../lib/content';

const SITE = 'https://ottopay.pro';
const STATIC = ['', '/features', '/pricing', '/about', '/contact', '/blog', '/guides', '/privacy', '/terms', '/delete-account'];

const day = (iso?: string | null) => (iso ? new Date(iso).toISOString().slice(0, 10) : undefined);
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export async function GET() {
  const [posts, pages] = await Promise.all([getBlogPosts(), getContentPages()]);
  const urls: { loc: string; lastmod?: string }[] = [
    ...STATIC.map((p) => ({ loc: `${SITE}${p}` })),
    ...posts.map((p) => ({ loc: `${SITE}/blog/${p.slug}`, lastmod: day(p.updated_at || p.published_at) })),
    ...pages.map((p) => ({ loc: `${SITE}${p.url_path}`, lastmod: day(p.updated_at || p.published_at) })),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`).join('\n')}
</urlset>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
}
