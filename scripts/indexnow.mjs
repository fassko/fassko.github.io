// Pings IndexNow (Bing, Yandex, Seznam, Naver, ...) with recently changed URLs from the built sitemap.
// Run after deploy: node scripts/indexnow.mjs [days=3]
// The key is public by design; IndexNow verifies it at https://kristaps.me/<key>.txt.
import { readFile } from 'node:fs/promises';

const HOST = 'kristaps.me';
const KEY = 'b1c64b5e8a36e4e95e628593356177c9';
const days = Number(process.argv[2] ?? 3);
const since = Date.now() - days * 24 * 60 * 60 * 1000;

const xml = await readFile(new URL('../dist/sitemap-0.xml', import.meta.url), 'utf8');
const urls = [...xml.matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)]
  .filter(([, , lastmod]) => lastmod && Date.parse(lastmod) >= since)
  .map(([, loc]) => loc);

if (urls.length === 0) {
  console.log(`indexnow: no URLs changed in the last ${days} days`);
  process.exit(0);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: `https://${HOST}/${KEY}.txt`,
    urlList: urls,
  }),
});
console.log(`indexnow: ${res.status} for ${urls.length} URLs`);
for (const url of urls) console.log(`  ${url}`);
if (!res.ok && res.status !== 202) process.exit(1);
