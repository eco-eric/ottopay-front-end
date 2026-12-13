// Turns a post's markdown into HTML for the site, plus what the page needs around it:
// the first "# heading" becomes the page's h1 (so it isn't shown twice), and a FAQ section
// becomes FAQPage structured data.
import { Marked, type Tokens } from 'marked';

export const APP_SIGNUP = 'https://app.ottopay.pro/auth?mode=signup';

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Old Lovable-era links that point at app screens now live on app.ottopay.pro. */
export function fixHref(href: string): string {
  const h = href.trim();
  if (/^\/(signup|sign-up|register|get-started)(\/|\?|#|$)/i.test(h)) return APP_SIGNUP;
  if (/^\/auth(\/|\?|#|$)/i.test(h)) return `https://app.ottopay.pro${h}`;
  if (/^https?:\/\/(www\.)?ottopay\.pro\//i.test(h)) return h.replace(/^https?:\/\/(www\.)?ottopay\.pro/i, '') || '/';
  return h;
}

const marked = new Marked({
  gfm: true,
  breaks: true,
  renderer: {
    // Raw HTML in a post is shown as text, never run.
    html({ text }: Tokens.HTML | Tokens.Tag) {
      return escapeHtml(text);
    },
    link({ href, title, tokens }: Tokens.Link) {
      const text = this.parser.parseInline(tokens);
      const url = fixHref(href);
      if (/^\s*(javascript|data|vbscript):/i.test(url)) return text;
      const external = /^https?:\/\//i.test(url) && !/^https:\/\/app\.ottopay\.pro/i.test(url);
      const t = title ? ` title="${escapeHtml(title)}"` : '';
      const rel = external ? ' rel="noopener"' : '';
      return `<a href="${escapeHtml(url)}"${t}${rel}>${text}</a>`;
    },
    image({ href, title, text }: Tokens.Image) {
      if (!/^https:\/\//i.test(href)) return escapeHtml(text);
      const t = title ? ` title="${escapeHtml(title)}"` : '';
      return `<img src="${escapeHtml(href)}" alt="${escapeHtml(text)}"${t} loading="lazy" decoding="async" />`;
    },
  },
});

export interface Faq {
  question: string;
  answer: string;
}

export interface RenderedMarkdown {
  heading: string | null;
  html: string;
  faqs: Faq[];
  text: string;
}

const stripInline = (s: string) =>
  s
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

function findFaqs(markdown: string): Faq[] {
  const tokens = marked.lexer(markdown);
  const faqs: Faq[] = [];
  let inFaq = false;
  let pendingQuestion: string | null = null;
  let answer: string[] = [];
  const flush = () => {
    if (pendingQuestion && answer.length) faqs.push({ question: pendingQuestion, answer: stripInline(answer.join(' ')) });
    pendingQuestion = null;
    answer = [];
  };
  for (const tok of tokens) {
    if (tok.type === 'heading' && tok.depth <= 2) {
      flush();
      inFaq = /\b(faq|faqs|frequently asked|common questions)\b/i.test(tok.text);
      continue;
    }
    if (!inFaq) continue;
    if (tok.type === 'heading' && tok.depth >= 3) {
      flush();
      const q = stripInline(tok.text);
      if (q.endsWith('?')) pendingQuestion = q;
      continue;
    }
    if (tok.type === 'paragraph') {
      // **Question?** on its own line, answer below it.
      const m = /^\*\*(.+?\?)\*\*\s*\n([\s\S]+)$/.exec(tok.text);
      if (m) {
        flush();
        faqs.push({ question: stripInline(m[1]), answer: stripInline(m[2]) });
      } else if (pendingQuestion) {
        answer.push(tok.text);
      }
    }
  }
  flush();
  return faqs;
}

const BYLINE_BLOCK = /^(?:[*_]{0,2}(?:by|written by|author|read time|reading time|filed|published|updated|photograph|photo|image)[*_]{0,2}\s*:[*_]{0,2}[^\n]*(?:\n|$))+/i;

export function renderMarkdown(markdown: string): RenderedMarkdown {
  let source = (markdown ?? '').replace(/\r\n/g, '\n').trimStart();
  let heading: string | null = null;
  const h1 = /^#\s+(.+)\n?/.exec(source);
  if (h1) {
    heading = stripInline(h1[1]);
    source = source.slice(h1[0].length);
  }
  // Some posts open with a "By: / Read time: / Filed: / Photograph:" block. The page shows its own
  // byline, so drop that block (and keep it out of the summary text).
  source = source.trimStart().replace(BYLINE_BLOCK, '').trimStart();
  let html = marked.parse(source, { async: false }) as string;
  html = html.replace(/<table>/g, '<div class="table-wrap"><table>').replace(/<\/table>/g, '</table></div>');
  return { heading, html, faqs: findFaqs(source), text: stripInline(source) };
}

export function summary(text: string, max = 160): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ') > 80 ? cut.lastIndexOf(' ') : cut.length)}…`;
}
