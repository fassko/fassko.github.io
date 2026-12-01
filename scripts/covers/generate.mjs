// Generates 16:10 project covers into src/assets/projects/covers/.
// Run with: npm run covers
//
// Each cover crops the screen out of an existing mockup (no device frame)
// and places it on a tinted background, so it stays readable at card size.
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');

import sharp from 'sharp';
import { create as createFont } from 'fontkitten';

const fromImages = (file) => path.join(root, 'public/images', file);
const fromSources = (file) => path.join(root, 'scripts/covers/sources', file);
const fontFile = (file) => path.join(root, 'scripts/covers/fonts', file);
const outDir = path.join(root, 'src/assets/projects/covers');

const W = 1200;
const H = 750;

// ---------- helpers ----------

function gradient([from, to], angle = 'diagonal', { width = W, height = H } = {}) {
  const [x2, y2] = angle === 'vertical' ? ['0', '1'] : ['1', '1'];
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="${x2}" y2="${y2}">
      <stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>
    </linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
  </svg>`);
}

function roundedMask(w, h, r, { bottom = true } = {}) {
  // When the screen bleeds off the bottom edge, only round the top corners.
  const path = bottom
    ? `<rect width="${w}" height="${h}" rx="${r}" ry="${r}"/>`
    : `<path d="M0 ${r} Q0 0 ${r} 0 H${w - r} Q${w} 0 ${w} ${r} V${h} H0 Z"/>`;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${path}</svg>`);
}

async function screen(file, crop, width, { radius = 18, roundBottom = false, border } = {}) {
  let img = sharp(file);
  if (crop) img = img.extract({ left: crop.x, top: crop.y, width: crop.w, height: crop.h });
  const resized = await img.resize({ width }).png().toBuffer();
  const { height } = await sharp(resized).metadata();

  let out = await sharp(resized)
    .composite([{ input: roundedMask(width, height, radius, { bottom: roundBottom }), blend: 'dest-in' }])
    .png()
    .toBuffer();

  if (border) {
    const b = border.width;
    const frame = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width + b * 2}" height="${height + b * 2}">
      <rect width="100%" height="100%" rx="${radius + b}" ry="${radius + b}" fill="${border.color}"/>
    </svg>`);
    out = await sharp(frame).composite([{ input: out, left: b, top: b }]).png().toBuffer();
  }
  return out;
}

async function shadow(layer, { blur = 28, opacity = 0.28, color = '0,0,0' } = {}) {
  const { width, height } = await sharp(layer).metadata();
  const pad = blur * 2;
  const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width + pad * 2}" height="${height + pad * 2}">
    <rect x="${pad}" y="${pad}" width="${width}" height="${height}" rx="22" fill="rgba(${color},${opacity})"/>
  </svg>`);
  return { input: await sharp(svg).blur(blur).png().toBuffer(), offset: -pad };
}

async function place(layer, left, top, opts) {
  const s = await shadow(layer, opts);
  return [
    { input: s.input, left: left + s.offset, top: top + s.offset + 14 },
    { input: layer, left, top },
  ];
}

// Text is drawn as vector outlines from the bundled fonts, so the result
// doesn't depend on which fonts the machine has installed.
const fontCache = new Map();
async function loadFont(file, weight) {
  const key = `${file}:${weight}`;
  if (!fontCache.has(key)) {
    const font = createFont(await readFile(fontFile(file)));
    fontCache.set(key, weight ? font.getVariation({ wght: weight }) : font);
  }
  return fontCache.get(key);
}

async function text(str, { file, weight, size, color, alpha = 1 }) {
  const font = await loadFont(file, weight);
  const scale = size / font.unitsPerEm;
  let x = 0;
  const paths = [];
  for (const glyph of font.glyphsForString(str)) {
    paths.push(
      `<path transform="translate(${(x * scale).toFixed(2)} ${(font.ascent * scale).toFixed(2)}) scale(${scale} ${-scale})" d="${glyph.path.toSVG()}"/>`,
    );
    x += glyph.advanceWidth;
  }
  const width = Math.ceil(x * scale);
  const height = Math.ceil((font.ascent - font.descent) * scale);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
    <g fill="${color}" fill-opacity="${alpha}">${paths.join('')}</g>
  </svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function render(name, background, layers, { width: canvasW = W, height: canvasH = H } = {}) {
  // Clip each layer to the canvas so bleeding screens don't make sharp throw.
  const clipped = [];
  for (const layer of layers) {
    const meta = await sharp(layer.input).metadata();
    const left = Math.max(0, layer.left);
    const top = Math.max(0, layer.top);
    const cropLeft = left - layer.left;
    const cropTop = top - layer.top;
    const width = Math.min(meta.width - cropLeft, canvasW - left);
    const height = Math.min(meta.height - cropTop, canvasH - top);
    if (width <= 0 || height <= 0) continue;
    const input =
      cropLeft || cropTop || width < meta.width || height < meta.height
        ? await sharp(layer.input).extract({ left: cropLeft, top: cropTop, width, height }).png().toBuffer()
        : layer.input;
    clipped.push({ input, left, top });
  }

  const file = path.join(outDir, `${name}.jpg`);
  await sharp(background).composite(clipped).jpeg({ quality: 88, mozjpeg: true }).toFile(file);
  console.log('wrote', path.relative(root, file));
}

// The three Flare mockups share one laptop frame.
const flareLaptopScreen = { x: 228, y: 270, w: 895, h: 560 };

// ---------- covers ----------

const covers = {
  // The home page's lead card stretches this cover to about 1250px wide, so
  // it is rendered at 2x from a 2x screenshot of dev.flare.network
  // (1440x900 viewport, cookie banner removed).
  async 'flare-network'() {
    const size = { width: W * 2, height: H * 2 };
    const s = await screen(fromSources('flare-devhub.jpg'), null, 2000, { radius: 36 });
    return [
      gradient(['#fff1f4', '#f9c2d1'], 'diagonal', size),
      await place(s, 200, 220, { blur: 56, opacity: 0.18 }),
      size,
    ];
  },

  async 'flare-mcp'() {
    const s = await screen(fromImages('flare-mcp.jpg'), flareLaptopScreen, 1000, {
      border: { width: 2, color: 'rgba(255,255,255,0.28)' },
    });
    return [gradient(['#2b0a16', '#0b0b0f']), await place(s, 100, 110, { opacity: 0.6 })];
  },

  async 'flare-ai-skills'() {
    const s = await screen(fromImages('flare-ai-skills.jpg'), flareLaptopScreen, 1000, {
      border: { width: 2, color: 'rgba(255,255,255,0.28)' },
    });
    return [gradient(['#0d1117', '#3a0c1c']), await place(s, 100, 110, { opacity: 0.6 })];
  },

  async 'latvia-weather'() {
    const web = await screen(fromImages('weather-latvia-com.jpg'), { x: 203, y: 232, w: 715, h: 448 }, 860);
    const phone = await screen(
      fromSources('latvia-weather-iphone-forecast.jpg'),
      { x: 112, y: 690, w: 1066, h: 2113 },
      290,
      { radius: 34, roundBottom: true, border: { width: 7, color: '#111827' } },
    );
    return [
      gradient(['#e8f5ff', '#7cc4f5']),
      [...(await place(web, 70, 100, { opacity: 0.22 })), ...(await place(phone, 850, 150, { opacity: 0.35 }))],
    ];
  },

  async 'salto-x'() {
    const s = await screen(fromImages('salto-x-dashboard.jpg'), null, 1000);
    return [gradient(['#f4f0ff', '#c4b5fd']), await place(s, 100, 100, { opacity: 0.2 })];
  },

  async qminder() {
    // Trim the transparent margins so the devices fill the cover.
    const trimmed = (file, width) =>
      sharp(fromImages(file)).trim().toBuffer().then((b) => sharp(b).resize({ width }).png().toBuffer());
    const signIn = await trimmed('qminder-sign-in.png', 640);
    const tv = await trimmed('qminder-apple-tv.png', 640);
    return [
      gradient(['#0f3d38', '#2f8f6f']),
      [
        { input: signIn, left: 20, top: 120 },
        { input: tv, left: 540, top: 250 },
      ],
    ];
  },

  async 'x402-agent'() {
    const grid = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
      <defs><pattern id="p" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M40 0H0V40" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>
      </pattern></defs>
      <rect width="100%" height="100%" fill="url(#p)"/>
    </svg>`);
    const code = await text('HTTP 402', { file: 'JetBrainsMono.ttf', weight: 500, size: 170, color: '#f5f5f7' });
    const label = await text('Payment Required', { file: 'JetBrainsMono.ttf', weight: 400, size: 50, color: '#fb7185' });
    const flow = await text('AI agent  →  pays per call  →  TEE  →  weather data', {
      file: 'SpaceGrotesk.ttf',
      weight: 500,
      size: 40,
      color: '#f5f5f7',
      alpha: 0.7,
    });
    return [
      gradient(['#0b0d12', '#2a0f1b']),
      [
        { input: grid, left: 0, top: 0 },
        { input: code, left: 84, top: 170 },
        { input: label, left: 96, top: 400 },
        { input: flow, left: 96, top: 560 },
      ],
    ];
  },
};

await mkdir(outDir, { recursive: true });
const only = process.argv.slice(2);
for (const [name, build] of Object.entries(covers)) {
  if (only.length && !only.includes(name)) continue;
  const [background, layers, size] = await build();
  await render(name, background, layers, size);
}
