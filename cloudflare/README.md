# Cloudflare setup

kristaps.me is served by GitHub Pages behind Cloudflare. GitHub Pages only serves static files, so header-based behavior has to live in Cloudflare.

## Markdown content negotiation (Worker)

`markdown-negotiation.js` returns the Markdown copy of a page when a request sends `Accept: text/markdown`, and adds `Vary: Accept`. The `.md` files themselves are built by Astro (`src/pages/**/*.md.ts`).

1. Deploy with Wrangler (config in `wrangler.toml`, route `kristaps.me/*`):

   ```sh
   npx wrangler login            # once; opens the browser
   npx wrangler deploy --config cloudflare/wrangler.toml
   ```

   Without a browser, set `CLOUDFLARE_API_TOKEN` to a token with *Workers Scripts: Edit* (account) and *Workers Routes: Edit* (zone kristaps.me) instead of logging in.
2. To remove it: `npx wrangler delete --config cloudflare/wrangler.toml`.
3. Check:

   ```sh
   curl -sI -H 'Accept: text/markdown' https://kristaps.me/ | grep -i -E 'content-type|vary'
   curl -sI -H 'Accept: text/html' https://kristaps.me/ | grep -i -E 'content-type|vary'
   curl -s -o /dev/null -w '%{http_code}\n' -H 'Accept: text/markdown' https://kristaps.me/nope/
   ```

   Expect `text/markdown` + `Vary: Accept`, then `text/html` + `Vary: ..., Accept`, then `404`.
4. Re-run `npx is-agentic kristaps.me`.

