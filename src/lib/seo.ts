// Structured data and meta helpers shared by the blog and the SEO pages.
import type { Faq } from './markdown';

const SITE = 'https://ottopay.pro';

/** Use a stored canonical only when it points at this site. */
export function canonicalFor(stored: string | null | undefined, path: string): string {
  if (stored && /^https:\/\/ottopay\.pro(\/|$)/.test(stored.trim())) return stored.trim();
  return `${SITE}${path}`;
}

export function authorName(stored: string | null | undefined): string {
  return stored?.trim() || 'OttoPay';
}

interface ArticleInput {
  type?: 'Article' | 'BlogPosting';
  headline: string;
  description: string;
  url: string;
  image?: string | null;
  author?: string | null;
  published?: string | null;
  modified?: string | null;
}

export function articleLd(a: ArticleInput) {
  return {
    '@context': 'https://schema.org',
    '@type': a.type ?? 'Article',
    headline: a.headline,
    description: a.description,
    mainEntityOfPage: a.url,
    ...(a.image ? { image: a.image } : {}),
    author: a.author && !/^ottopay$/i.test(a.author) ? { '@type': 'Person', name: a.author } : { '@type': 'Organization', name: 'OttoPay' },
    publisher: { '@type': 'Organization', name: 'OttoPay', logo: { '@type': 'ImageObject', url: `${SITE}/favicon.png` } },
    ...(a.published ? { datePublished: a.published } : {}),
    ...(a.modified || a.published ? { dateModified: a.modified || a.published } : {}),
  };
}

export function faqLd(faqs: Faq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${SITE}${it.path}` })),
  };
}

/** A row's own structured_data, when set, replaces what the page would build. */
export function storedLd(stored: unknown): unknown[] | null {
  if (!stored) return null;
  if (Array.isArray(stored)) return stored.length ? stored : null;
  if (typeof stored === 'object' && Object.keys(stored as object).length) return [stored];
  return null;
}
