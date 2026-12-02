import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Match Publish tag paths: lowercase, spaces → hyphens, strip other punctuation. */
export function slugifyTag(tag) {
  return tag
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  return match?.[1] ?? '';
}

function parseDate(value) {
  if (!value) return undefined;
  const date = new Date(value.trim());
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function git(args) {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
}

/**
 * Date of the last commit touching any of `files`. Returns undefined outside a git checkout or
 * in a shallow clone (where every file would get the HEAD date), so the sitemap omits lastmod
 * rather than claiming every page changed at build time.
 */
let gitUsable;
function lastCommitDate(files) {
  if (gitUsable === undefined) {
    try {
      gitUsable = git(['rev-parse', '--is-shallow-repository']) === 'false';
    } catch {
      gitUsable = false;
    }
  }
  if (!gitUsable) return undefined;
  try {
    return parseDate(git(['log', '-1', '--format=%cI', '--', ...files]));
  } catch {
    return undefined;
  }
}

function latest(...dates) {
  return dates.filter(Boolean).sort((a, b) => b - a)[0];
}

/**
 * Build lastmod maps and substantial tag URLs (≥3 posts) for the sitemap.
 * Kept as plain ESM so `astro.config.mjs` can import it at config time.
 */
export function collectSitemapData(site = 'https://kristaps.me') {
  const blogDir = join(process.cwd(), 'src/content/blog');
  const lastmodByPath = new Map();
  const tagCounts = new Map();
  const tagLastmod = new Map();

  for (const file of readdirSync(blogDir).filter((name) => name.endsWith('.md'))) {
    const raw = readFileSync(join(blogDir, file), 'utf8');
    const front = parseFrontmatter(raw);
    const slug = file.replace(/\.md$/, '');
    const updated = parseDate(front.match(/^updated:\s*(.+)$/m)?.[1]);
    const date = parseDate(front.match(/^date:\s*(.+)$/m)?.[1]);
    const lastmod = updated ?? date;
    if (lastmod) {
      lastmodByPath.set(`/blog/${slug}/`, lastmod);
    }

    const tagsLine = front.match(/^tags:\s*(.+)$/m)?.[1];
    if (!tagsLine) continue;

    for (const tag of tagsLine.split(',').map((part) => part.trim()).filter(Boolean)) {
      const key = slugifyTag(tag);
      tagCounts.set(key, (tagCounts.get(key) ?? 0) + 1);
      if (lastmod) {
        const prev = tagLastmod.get(key);
        if (!prev || lastmod > prev) tagLastmod.set(key, lastmod);
      }
    }
  }

  const substantialTagUrls = new Set();
  for (const [slug, count] of tagCounts) {
    if (count < 3) continue;
    const path = `/tags/${slug}/`;
    substantialTagUrls.add(`${site}${path}`);
    const lastmod = tagLastmod.get(slug);
    if (lastmod) lastmodByPath.set(path, lastmod);
  }

  // Static pages: last commit touching the page or the data it renders. Listing pages also
  // change whenever a post is published or updated.
  const newestPost = latest(...[...lastmodByPath.entries()].filter(([p]) => p.startsWith('/blog/')).map(([, d]) => d));
  const layout = ['src/layouts', 'src/components', 'src/site.config.ts'];
  const staticSources = [
    ['/', ['src/pages/index.astro', 'src/data/projects.ts', ...layout], true],
    ['/about/', ['src/pages/about.astro', ...layout], false],
    ['/contact/', ['src/pages/contact.astro', ...layout], false],
    ['/blog/', ['src/pages/blog/index.astro', ...layout], true],
    ['/talks/', ['src/pages/talks.astro', 'src/data/talks.json', ...layout], false],
    ['/projects/', ['src/pages/projects.astro', 'src/data/projects.ts', ...layout], false],
    ['/tags/', ['src/pages/tags/index.astro', ...layout], true],
  ];
  for (const [path, files, listsPosts] of staticSources) {
    if (lastmodByPath.has(path)) continue;
    const date = latest(lastCommitDate(files), listsPosts ? newestPost : undefined);
    if (date) lastmodByPath.set(path, date);
  }

  // Project detail pages.
  try {
    const projectsRaw = readFileSync(join(process.cwd(), 'src/data/projects.ts'), 'utf8');
    const projectsDate = lastCommitDate(['src/data/projects.ts', 'src/pages/projects/[slug].astro']);
    if (projectsDate) {
      for (const match of projectsRaw.matchAll(/slug:\s*'([^']+)'/g)) {
        lastmodByPath.set(`/projects/${match[1]}/`, projectsDate);
      }
    }
  } catch {
    // ignore
  }

  return { lastmodByPath, substantialTagUrls };
}
