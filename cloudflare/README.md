# Cloudflare setup

kristaps.me is served by GitHub Pages behind Cloudflare. GitHub Pages only serves static files, so header-based behavior has to live in Cloudflare.

## Markdown content negotiation (Worker)

`markdown-negotiation.js` returns the Markdown copy of a page when a request sends `Accept: text/markdown`, and adds `Vary: Accept`. The `.md` files themselves are built by Astro (`src/pages/**/*.md.ts`).

1. Cloudflare dashboard → Workers & Pages → Create → Worker. Paste `markdown-negotiation.js` and deploy.
2. Worker → Settings → Domains & Routes → Add route: `kristaps.me/*` (zone kristaps.me).
3. Check:

   ```sh
   curl -sI -H 'Accept: text/markdown' https://kristaps.me/ | grep -i -E 'content-type|vary'
   curl -sI -H 'Accept: text/html' https://kristaps.me/ | grep -i -E 'content-type|vary'
   curl -s -o /dev/null -w '%{http_code}\n' -H 'Accept: text/markdown' https://kristaps.me/nope/
   ```

   Expect `text/markdown` + `Vary: Accept`, then `text/html` + `Vary: ..., Accept`, then `404`.
4. Re-run `npx is-agentic kristaps.me`.

