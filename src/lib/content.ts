// Blog posts and SEO pages come from the OttoPay Supabase project at build time.
// Only rows that are published (status 'published' with a past published_at) are readable with
// the publishable key, so drafts never reach the site. A new post shows up on the next deploy.
//
// Settings (already in Vercel for this project): VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY.
// For a local build without network access, set CONTENT_FIXTURE to a JSON file shaped like
// { "blog": BlogPost[], "pages": ContentPage[] }.
import { readFileSync } from 'node:fs';

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string | null;
  body_markdown: string;
  author_name: string | null;
  hero_image_url: string | null;
  meta_title: string | null;
  meta_description: string | null;
  canonical_url: string | null;
  og_title: string | null;
  og_description: string | null;
  og_image_url: string | null;
  structured_data: unknown;
  published_at: string;
  updated_at: string | null;
  tags: string[] | null;
}

export interface ContentPage {
  url_path: string;
  template_id: string | null;
  title: string;
  excerpt: string | null;
  body_markdown: string;
  author_name: string | null;
  hero_image_url: string | null;
  meta_title: string | null;
  meta_description: string | null;
  canonical_url: string | null;
  og_title: string | null;
  og_description: string | null;
  og_image_url: string | null;
  structured_data: unknown;
  published_at: string;
  updated_at: string | null;
  trade: string | null;
  metro: string | null;
}

const BLOG_COLUMNS =
  'slug,title,excerpt,body_markdown,author_name,hero_image_url,meta_title,meta_description,canonical_url,og_title,og_description,og_image_url,structured_data,published_at,updated_at,tags';
const PAGE_COLUMNS =
  'url_path,template_id,title,excerpt,body_markdown,author_name,hero_image_url,meta_title,meta_description,canonical_url,og_title,og_description,og_image_url,structured_data,published_at,updated_at,trade,metro';

// Paths the hand-built pages own. A content row with one of these paths is skipped.
export const RESERVED_PATHS = new Set(['/', '/features', '/pricing', '/why-us', '/about', '/contact', '/blog', '/guides', '/privacy', '/terms', '/delete-account', '/404']);

const env = (name: string) => process.env[name]?.trim() || (import.meta.env as Record<string, string | undefined>)[name]?.trim();

async function fetchTable<T>(table: string, columns: string): Promise<T[]> {
  const base = env('VITE_SUPABASE_URL');
  const key = env('VITE_SUPABASE_PUBLISHABLE_KEY');
  if (!base || !key) {
    throw new Error(
      'Content: set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (or CONTENT_FIXTURE for a local build).',
    );
  }
  const url = `${base.replace(/\/$/, '')}/rest/v1/${table}?select=${columns}&status=eq.published&order=published_at.desc&limit=1000`;
  let lastError: unknown;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { apikey: key, Accept: 'application/json' } });
      if (!res.ok) throw new Error(`${table}: HTTP ${res.status} ${await res.text()}`);
      return (await res.json()) as T[];
    } catch (e) {
      lastError = e;
      await new Promise((r) => setTimeout(r, 500 * attempt));
    }
  }
  // Fail the build rather than publish a site with the blog and SEO pages missing.
  throw new Error(`Content: could not load ${table}. ${String(lastError)}`);
}

let cache: Promise<{ blog: BlogPost[]; pages: ContentPage[] }> | undefined;

export function loadContent() {
  cache ??= (async () => {
    const fixture = env('CONTENT_FIXTURE');
    if (fixture) {
      const data = JSON.parse(readFileSync(fixture, 'utf8'));
      return { blog: data.blog ?? [], pages: data.pages ?? [] };
    }
    const [blog, pages] = await Promise.all([
      fetchTable<BlogPost>('blog_posts', BLOG_COLUMNS),
      fetchTable<ContentPage>('content_pages', PAGE_COLUMNS),
    ]);
    return { blog, pages };
  })();
  return cache;
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  const { blog } = await loadContent();
  return blog.filter((p) => /^[a-z0-9-]+$/.test(p.slug));
}

export async function getContentPages(): Promise<ContentPage[]> {
  const { pages } = await loadContent();
  return pages.filter((p) => /^\/[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(p.url_path) && !RESERVED_PATHS.has(p.url_path));
}

/** Short label for the kind of page, shown above the heading and used to group the guides index. */
export function pageKind(page: Pick<ContentPage, 'url_path' | 'template_id'>): string {
  if (page.url_path.startsWith('/free-tools/')) return 'Free tool';
  switch (page.template_id) {
    case 'T-COMPARISON':
      return 'Comparison';
    case 'T-TRADE-CITY':
      return 'Local guide';
    case 'T-TRADE-GUIDE':
      return 'Trade guide';
    case 'T-FEATURE-DEEPDIVE':
      return 'Feature';
    default:
      return 'Guide';
  }
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/Chicago' });
}

/** "HVAC Invoicing Software for Contractors | OttoPay" -> "HVAC Invoicing Software for Contractors" */
export function plainTitle(title: string): string {
  return title.replace(/\s*[|–—-]\s*OttoPay\s*$/i, '').trim();
}

const IMAGE_HOST = 'https://dugcfcefpmdkmqeudzpm.supabase.co/storage/v1/object/public/blog-images/';

/**
 * Blog images are large PNGs. On Vercel they go through Vercel's image resizer (allowed for the
 * blog-images bucket in vercel.json); anything else is used as is.
 */
export function imageSrc(url: string | null | undefined, width: 480 | 800 | 1200 = 1200): string | null {
  if (!url) return null;
  if (!url.startsWith(IMAGE_HOST) || process.env.VERCEL !== '1') return url;
  return `/_vercel/image?url=${encodeURIComponent(url)}&w=${width}&q=75`;
}
