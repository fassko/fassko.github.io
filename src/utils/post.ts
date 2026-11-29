import type { CollectionEntry } from 'astro:content';

/** Collection `id` is the URL slug in the Content Layer API. */
export function postSlug(post: CollectionEntry<'blog'> | string): string {
  if (typeof post === 'string') {
    return post.replace(/\.md$/, '');
  }
  return post.id.replace(/\.md$/, '');
}

function normalizeProse(text: string): string {
  return text
    .replace(/\]\([^)]*\)/g, '')
    .replace(/[`*_[\]"']/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * True when the post body already opens with its description, so the dek
 * above the article would repeat it. Compares the first 50 normalized chars
 * because some descriptions are shortened versions of the opening paragraph.
 */
export function bodyOpensWithDescription(body: string, description?: string): boolean {
  if (!description) return false;
  const firstParagraph = body
    .trim()
    .split(/\n\s*\n/)
    .find((block) => block.trim() && !/^\s*(<|!|#|import\b)/.test(block));
  if (!firstParagraph) return false;
  return normalizeProse(firstParagraph).slice(0, 50) === normalizeProse(description).slice(0, 50);
}
