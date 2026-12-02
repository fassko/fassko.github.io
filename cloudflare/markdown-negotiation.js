// Cloudflare Worker: Markdown content negotiation for kristaps.me.
//
// GitHub Pages can't vary a response on the Accept header, so this Worker sits in front of it.
// Requests that ask for text/markdown get the Markdown copy the build already publishes:
//   /                   -> /index.md
//   /blog/<slug>/       -> /blog/<slug>.md
//   /projects/<slug>/   -> /projects/<slug>.md
// Pages without a copy fall back to HTML. Missing pages get a Markdown 404 body.
// Every negotiated response carries `Vary: Accept`.
//
// Deploy: Cloudflare dashboard -> Workers & Pages -> Create Worker, paste this file, then
// add a route `kristaps.me/*` for the zone. See cloudflare/README.md.

const MIRRORS = [
  [/^\/$/, () => '/index.md'],
  [/^\/blog\/([^/]+)\/$/, (m) => `/blog/${m[1]}.md`],
  [/^\/projects\/([^/]+)\/$/, (m) => `/projects/${m[1]}.md`],
];

const NOT_FOUND_MD = `# Page not found

There is no page at this address on kristaps.me.

- Site index for agents: https://kristaps.me/llms.txt
- Full text of every post: https://kristaps.me/llms-full.txt
- Sitemap: https://kristaps.me/sitemap.xml
- Blog: https://kristaps.me/blog/
`;

/** True when the client ranks text/markdown at least as high as text/html. */
function wantsMarkdown(accept) {
  if (!accept) return false;
  const q = (type) => {
    for (const part of accept.split(',')) {
      const [media, ...params] = part.trim().split(';');
      if (media.trim().toLowerCase() !== type) continue;
      const qParam = params.find((p) => p.trim().startsWith('q='));
      return qParam ? Number(qParam.trim().slice(2)) : 1;
    }
    return -1;
  };
  const md = q('text/markdown');
  return md > 0 && md >= q('text/html');
}

function withVary(response) {
  const out = new Response(response.body, response);
  const vary = out.headers.get('Vary');
  if (!vary || !/\baccept\b(?!-)/i.test(vary)) {
    out.headers.set('Vary', vary ? `${vary}, Accept` : 'Accept');
  }
  return out;
}

function markdown(body, status) {
  return new Response(body, {
    status,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Vary': 'Accept',
      'Cache-Control': 'public, max-age=600',
    },
  });
}

export default {
  async fetch(request) {
    const isRead = request.method === 'GET' || request.method === 'HEAD';
    if (!isRead || !wantsMarkdown(request.headers.get('Accept'))) {
      return withVary(await fetch(request));
    }

    const url = new URL(request.url);
    for (const [pattern, toMirror] of MIRRORS) {
      const match = url.pathname.match(pattern);
      if (!match) continue;
      const mirror = await fetch(new URL(toMirror(match), url.origin), { method: request.method });
      if (mirror.ok) return markdown(mirror.body, 200);
      break;
    }

    const page = await fetch(request);
    if (page.status === 404) return markdown(NOT_FOUND_MD, 404);
    return withVary(page);
  },
};
