import type { CollectionEntry } from 'astro:content';
import { projectPath, type CaseStudyProject } from '@/data/projects';
import { siteConfig } from '@/site.config';
import { absoluteUrl } from '@/utils/seo';
import { postSlug } from '@/utils/post';

/**
 * Markdown copies of pages for agents (`<link rel="alternate" type="text/markdown">`).
 * Site-relative links and images become absolute so the file reads correctly on its own.
 */
function absolutizeLinks(markdown: string): string {
  return markdown
    .replace(/\]\(\/(?!\/)/g, `](${siteConfig.url}/`)
    .replace(/(src|href)="\/(?!\/)/g, `$1="${siteConfig.url}/`);
}

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

const byline = `[${siteConfig.name}](${siteConfig.url}/about/), ${siteConfig.role}`;

export function postMarkdownPath(post: CollectionEntry<'blog'>): string {
  return `/blog/${postSlug(post)}.md`;
}

export function postMarkdown(post: CollectionEntry<'blog'>): string {
  const { title, description, date, updated, tags, faq } = post.data;
  const lines = [`# ${title}`, ''];
  if (description) lines.push(`> ${absolutizeLinks(description)}`, '');
  lines.push(`- URL: ${absoluteUrl(`/blog/${postSlug(post)}/`)}`);
  lines.push(`- Author: ${byline}`);
  lines.push(`- Published: ${isoDay(date)}`);
  if (updated && updated.getTime() !== date.getTime()) lines.push(`- Updated: ${isoDay(updated)}`);
  if (tags.length) lines.push(`- Tags: ${tags.join(', ')}`);
  lines.push('', absolutizeLinks((post.body ?? '').trim()), '');

  if (faq?.length) {
    lines.push('## FAQ', '');
    for (const item of faq) lines.push(`### ${item.question}`, '', item.answer, '');
  }
  return lines.join('\n').trimEnd().concat('\n');
}

export function projectMarkdownPath(project: CaseStudyProject): string {
  return `/projects/${project.slug}.md`;
}

export function projectMarkdown(project: CaseStudyProject): string {
  const lines = [`# ${project.title}`, '', `> ${project.description}`, ''];
  lines.push(`- URL: ${absoluteUrl(projectPath(project))}`);
  lines.push(`- Author: ${byline}`);
  if (project.role) lines.push(`- Role: ${project.role}`);
  if (project.year) lines.push(`- Year: ${project.year}`);
  if (project.link) lines.push(`- Link: ${project.link}`);
  if (project.tags?.length) lines.push(`- Tags: ${project.tags.join(', ')}`);
  lines.push('');

  for (const paragraph of project.overview ?? []) lines.push(absolutizeLinks(paragraph), '');

  if (project.stack?.length) {
    lines.push('## Stack', '', ...project.stack.map((item) => `- ${item}`), '');
  }
  if (project.architecture?.length) {
    lines.push('## Architecture', '');
    for (const section of project.architecture) lines.push(`### ${section.title}`, '', section.copy, '');
  }
  const links = [...(project.stores ?? []).map((s) => ({ label: s.platform === 'ios' ? 'App Store' : 'Google Play', href: s.href })), ...(project.links ?? [])];
  if (links.length) {
    lines.push('## Links', '', ...links.map((item) => `- [${item.label}](${absoluteUrl(item.href)})`), '');
  }
  return lines.join('\n').trimEnd().concat('\n');
}

export function markdownResponse(body: string): Response {
  return new Response(body, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}
