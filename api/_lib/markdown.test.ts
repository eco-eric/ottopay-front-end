import { describe, expect, it } from 'vitest';
import { renderMarkdown } from '../../src/lib/markdown';

describe('renderMarkdown', () => {
  it('drops a leading byline block', () => {
    const r = renderMarkdown('# Title\n\n**By:** Eric\n**Read time:** 10 minutes\n**Filed:** May 1, 2026\n\nFirst real line.');
    expect(r.heading).toBe('Title');
    expect(r.html).not.toContain('Read time');
    expect(r.text.startsWith('First real line')).toBe(true);
  });
  it('keeps a body that starts with ordinary text', () => {
    expect(renderMarkdown('Byline-free post: here is why.').text).toContain('Byline-free post');
  });
});
