// Generates 1200x630 Open Graph images into public/og/ (gitignored; runs before every build).
//   public/og/default.jpg          site-wide fallback
//   public/og/blog/<slug>.jpg      title card per post
//   public/og/projects/<slug>.jpg  project cover cropped to 1.91:1
// Run with: npm run og
import { mkdir, readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { create as createFont } from 'fontkitten';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const outDir = path.join(root, 'public/og');
const blogDir = path.join(root, 'src/content/blog');
const coversDir = path.join(root, 'src/assets/projects/covers');
const fontFile = (file) => path.join(root, 'scripts/covers/fonts', file);

const W = 1200;
const H = 630;
const PAD = 80;
const BG = '#08080a';
const TEXT = '#f2f3f5';
const MUTED = '#9a9ba1';
const NAME = 'Kristaps Grinbergs';
const ROLE = 'Developer Relations Engineer Lead at Flare Network';
const ROLE_SHORT = 'DevRel Engineer Lead, Flare Network';

// ---------- text as vector outlines (no dependency on installed fonts) ----------

const fonts = new Map();
async function font(file, weight) {
  const key = `${file}:${weight}`;
  if (!fonts.has(key)) {
    const base = createFont(await readFile(fontFile(file)));
    fonts.set(key, weight ? base.getVariation({ wght: weight }) : base);
  }
  return fonts.get(key);
}

function measure(f, str, size) {
  let x = 0;
  for (const glyph of f.glyphsForString(str)) x += glyph.advanceWidth;
  return (x * size) / f.unitsPerEm;
}

/** SVG <g> for one line of text with its top-left corner at (left, top). */
function line(f, str, size, left, top, color) {
  const scale = size / f.unitsPerEm;
  let x = 0;
  const paths = [];
  for (const glyph of f.glyphsForString(str)) {
    paths.push(
      `<path transform="translate(${(left + x * scale).toFixed(2)} ${(top + f.ascent * scale).toFixed(2)}) scale(${scale} ${-scale})" d="${glyph.path.toSVG()}"/>`,
    );
    x += glyph.advanceWidth;
  }
  return `<g fill="${color}">${paths.join('')}</g>`;
}

/** Greedy word wrap; returns null when the text needs more than maxLines. */
function wrap(f, str, size, width, maxLines) {
  const lines = [];
  let current = '';
  for (const word of str.split(/\s+/)) {
    const next = current ? `${current} ${word}` : word;
    if (measure(f, next, size) <= width || !current) current = next;
    else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length <= maxLines ? lines : null;
}

function truncate(f, str, size, width) {
  if (measure(f, str, size) <= width) return str;
  let out = str;
  while (out.length > 1 && measure(f, `${out}…`, size) > width) out = out.slice(0, -1);
  return `${out.trimEnd()}…`;
}

// ---------- cards ----------

function frame(inner) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#121216"/><stop offset="1" stop-color="${BG}"/>
    </linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <rect x="${PAD}" y="${PAD - 4}" width="56" height="4" fill="${TEXT}"/>
    ${inner}
  </svg>`;
}

async function footer({ byline = true } = {}) {
  const mono = await font('JetBrainsMono.ttf');
  const size = 22;
  const site = 'kristaps.me';
  const siteW = measure(mono, site, size);
  const by = truncate(mono, `${NAME} · ${ROLE_SHORT}`, size, W - PAD * 2 - siteW - 40);
  return (
    (byline ? line(mono, by, size, PAD, H - PAD - 26, MUTED) : '') +
    line(mono, site, size, W - PAD - siteW, H - PAD - 26, TEXT)
  );
}

/** Title card: eyebrow label, wrapped title, byline. */
async function titleCard(eyebrow, title) {
  const display = await font('SpaceGrotesk.ttf', 600);
  const mono = await font('JetBrainsMono.ttf');
  const width = W - PAD * 2;

  let size = 72;
  let lines = null;
  for (; size >= 44; size -= 4) {
    lines = wrap(display, title, size, width, 4);
    if (lines) break;
  }
  if (!lines) {
    size = 44;
    lines = wrap(display, title, size, width, 99).slice(0, 4);
    lines[3] = truncate(display, `${lines[3]}…`, size, width);
  }

  const lineH = size * 1.12;
  const top = PAD + 64;
  const titleSvg = lines
    .map((text, i) => line(display, text, size, PAD, top + i * lineH, TEXT))
    .join('');
  const eyebrowSvg = line(mono, truncate(mono, eyebrow, 22, width), 22, PAD, PAD + 12, MUTED);
  return frame(eyebrowSvg + titleSvg + (await footer()));
}

async function defaultCard() {
  const display = await font('SpaceGrotesk.ttf', 600);
  const body = await font('SpaceGrotesk.ttf', 500);
  const name = line(display, NAME, 92, PAD, 190, TEXT);
  const role = line(body, ROLE, 38, PAD, 310, MUTED);
  const topics = line(
    await font('JetBrainsMono.ttf'),
    'x402 · AI agents · stablecoins · Web3',
    24,
    PAD,
    380,
    MUTED,
  );
  return frame(name + role + topics + (await footer({ byline: false })));
}

async function writeSvg(svg, file) {
  await mkdir(path.dirname(file), { recursive: true });
  await sharp(Buffer.from(svg)).jpeg({ quality: 86, mozjpeg: true }).toFile(file);
}

// ---------- sources ----------

function frontmatter(raw) {
  const block = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  const field = (name) => {
    const value = block.match(new RegExp(`^${name}:\\s*(.+)$`, 'm'))?.[1]?.trim();
    return value?.replace(/^(["'])(.*)\1$/, '$2');
  };
  return { title: field('title'), tags: field('tags'), date: field('date') };
}

async function blogCards() {
  const files = (await readdir(blogDir)).filter((name) => /\.mdx?$/.test(name) && !name.startsWith('_'));
  for (const file of files) {
    const slug = file.replace(/\.mdx?$/, '');
    const { title, tags, date } = frontmatter(await readFile(path.join(blogDir, file), 'utf8'));
    if (!title) continue;
    const year = date?.match(/\d{4}/)?.[0];
    const tagList = (tags ?? '')
      .replace(/^\[|\]$/g, '')
      .split(',')
      .map((tag) => tag.trim().replace(/^["']|["']$/g, ''))
      .filter(Boolean)
      .slice(0, 3);
    const eyebrow = ['blog', year, tagList.join(' · ')].filter(Boolean).join(' / ');
    await writeSvg(await titleCard(eyebrow, title), path.join(outDir, 'blog', `${slug}.jpg`));
  }
  return files.length;
}

async function projectCards() {
  if (!existsSync(coversDir)) return 0;
  const covers = (await readdir(coversDir)).filter((name) => name.endsWith('.jpg'));
  await mkdir(path.join(outDir, 'projects'), { recursive: true });
  for (const file of covers) {
    await sharp(path.join(coversDir, file))
      .resize(W, H, { fit: 'cover', position: 'top' })
      .jpeg({ quality: 86, mozjpeg: true })
      .toFile(path.join(outDir, 'projects', file));
  }
  return covers.length;
}

await writeSvg(await defaultCard(), path.join(outDir, 'default.jpg'));
const posts = await blogCards();
const projects = await projectCards();
console.log(`og: default + ${posts} posts + ${projects} projects → public/og/`);
