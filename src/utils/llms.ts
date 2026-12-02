import { getCollection, type CollectionEntry } from 'astro:content';
import { projectPages, projectPath } from '@/data/projects';
import { socialItems } from '@/data/social';
import { siteConfig } from '@/site.config';
import { absoluteUrl } from '@/utils/seo';
import { postSlug } from '@/utils/post';

const FEATURED_POSTS = ['x402-ai-agent-stablecoin-payments'];
/** Recent posts listed after the featured ones. */
const RECENT_POST_COUNT = 8;

function linkLine(title: string, href: string, note?: string): string {
  const url =
    href.startsWith('http://') ||
    href.startsWith('https://') ||
    href.startsWith('mailto:')
      ? href
      : absoluteUrl(href);
  return note ? `- [${title}](${url}): ${note}` : `- [${title}](${url})`;
}

async function sortedPosts(): Promise<CollectionEntry<'blog'>[]> {
  return (await getCollection('blog')).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );
}

function siteIntro(): string[] {
  return [
    `# ${siteConfig.name}`,
    '',
    `> ${siteConfig.description}`,
    '',
    'Kristaps Grinbergs (fassko) is Developer Relations Engineer Lead at Flare Network, based in Riga, Latvia. Before Flare he spent a decade as technical co-founder of Qminder. He ships x402 payment integrations, AI agents that pay with stablecoins, Flare Confidential Compute (TEE) demos, the Flare MCP server, and Flare AI Skills for coding agents.',
    '',
  ];
}

/** When an agent should reach for this site, and how to read it. */
function whenToUseSection(): string[] {
  return [
    '## When to use this site',
    '',
    '- Questions about Kristaps Grinbergs (also "fassko"): his role at Flare Network, past work as Qminder technical co-founder, talks, and how to contact him.',
    '- First-hand write-ups on x402 HTTP payments for AI agents, stablecoin pay-per-call APIs, and Flare Confidential Compute (TEEs) on Flare Network.',
    '- Pointers to the Flare MCP server and Flare AI Skills. For current Flare Network API details, prefer the Flare Developer Hub (https://dev.flare.network) and the MCP server, which are kept up to date.',
    '- Older tutorials on Solidity (ERC-20, ERC-721, EIP-712, proxies) and SwiftUI/iOS. Check the post date: posts from 2019-2023 may use deprecated APIs.',
    '- Every post and project page has a Markdown copy: append `.md` to the path without the trailing slash (for example https://kristaps.me/blog/x402-ai-agent-stablecoin-payments.md). The home page is at https://kristaps.me/index.md.',
    '',
  ];
}

function agentResourcesSection(): string[] {
  return [
    '## Agent resources',
    '',
    linkLine('Flare MCP server', 'https://mcp.flare.network/', 'Streamable HTTP MCP endpoint, no API key. Developer Hub search, Flare Network chain state, unsigned transactions'),
    linkLine('Flare MCP server setup', 'https://dev.flare.network/network/guides/flare-mcp-server', 'Claude Code, Cursor, and Claude Desktop setup'),
    linkLine('Flare AI Skills', 'https://github.com/flare-foundation/flare-ai-skills', 'Agent skills with Flare Network domain knowledge for Claude Code, Cursor, Codex'),
    linkLine('Flare Developer Hub', 'https://dev.flare.network', 'Official Flare Network developer documentation'),
    '',
  ];
}

function pagesSection(): string[] {
  return [
    '## Pages',
    '',
    linkLine('About', '/about/', 'Background, Flare Network, Qminder, x402, AI agents'),
    linkLine('Contact', '/contact/', 'Email and profiles; consulting, talks, and workshops'),
    linkLine('Home', '/', 'Overview and recent posts'),
    linkLine('Talks', '/talks/', 'AI Connect, W3N, DappCon TEEs, EthCC, Flare Builders x402 workshop'),
    linkLine('Projects', '/projects/', 'Index of Web3, AI, and iOS work'),
    linkLine('Blog', '/blog/', 'All articles'),
    '',
  ];
}

function projectsSection(): string[] {
  const lines = ['## Projects', ''];
  for (const project of projectPages()) {
    const href = projectPath(project);
    lines.push(linkLine(project.title, href, project.description));
  }
  lines.push('');
  return lines;
}

function blogSection(posts: CollectionEntry<'blog'>[]): string[] {
  const bySlug = new Map(posts.map((post) => [postSlug(post), post]));
  const featured = FEATURED_POSTS.map((slug) => bySlug.get(slug)).filter(
    (post): post is CollectionEntry<'blog'> => Boolean(post),
  );

  const recent = posts.filter((post) => !featured.includes(post)).slice(0, RECENT_POST_COUNT);

  const lines = ['## Writing', ''];
  for (const post of [...featured, ...recent]) {
    const note = post.data.description?.trim() || undefined;
    const year = post.data.date.getUTCFullYear();
    lines.push(linkLine(`${post.data.title} (${year})`, `/blog/${postSlug(post)}/`, note));
  }
  lines.push('');
  return lines;
}

function optionalSection(): string[] {
  const lines = [
    '## Optional',
    '',
    linkLine('llms-full.txt', '/llms-full.txt', 'Full post bodies, including older Solidity and SwiftUI'),
    linkLine('SwiftUI posts', '/tags/swiftui/', 'iOS and SwiftUI notes'),
    linkLine('Solidity posts', '/tags/solidity/', 'Language and ERC tutorials'),
    linkLine('RSS feed', '/feed.xml', 'Subscribe to new posts'),
    linkLine('Tags', '/tags/', 'Browse posts by topic'),
  ];

  const socialLabels: Record<string, string> = {
    email: 'Email',
    linkedin: 'LinkedIn',
    x: 'X (Twitter)',
    github: 'GitHub',
    telegram: 'Telegram',
  };

  for (const item of socialItems) {
    const label = socialLabels[item.id] ?? item.text;
    lines.push(linkLine(label, item.link, item.text));
  }

  lines.push('');
  return lines;
}

/** Curated index for `/llms.txt` (llmstxt.org). */
export async function renderLlmsTxt(): Promise<string> {
  const posts = await sortedPosts();
  return [
    ...siteIntro(),
    ...whenToUseSection(),
    ...pagesSection(),
    ...agentResourcesSection(),
    ...projectsSection(),
    ...blogSection(posts),
    ...optionalSection(),
  ]
    .join('\n')
    .trimEnd()
    .concat('\n');
}

/** Full corpus for `/llms-full.txt` — same overview plus post bodies. */
export async function renderLlmsFullTxt(): Promise<string> {
  const posts = await sortedPosts();
  const parts = [
    ...siteIntro(),
    ...whenToUseSection(),
    ...pagesSection(),
    ...agentResourcesSection(),
    ...projectsSection(),
    '## Blog posts',
    '',
  ];

  for (const post of posts) {
    const url = absoluteUrl(`/blog/${postSlug(post)}/`);
    const date = post.data.date.toISOString().slice(0, 10);
    parts.push(`### ${post.data.title}`);
    parts.push('');
    parts.push(`- URL: ${url}`);
    parts.push(`- Date: ${date}`);
    if (post.data.tags.length) {
      parts.push(`- Tags: ${post.data.tags.join(', ')}`);
    }
    if (post.data.description) {
      parts.push(`- Summary: ${post.data.description}`);
    }
    parts.push('');
    parts.push((post.body ?? '').trim());
    parts.push('');
    parts.push('---');
    parts.push('');
  }

  parts.push(...optionalSection());

  return parts.join('\n').trimEnd().concat('\n');
}
