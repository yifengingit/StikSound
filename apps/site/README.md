# StikSound site

The static, crawlable site for `stiksound.app`. Spanish lives at `/`, English at `/en/`. Every page is plain HTML built by Astro; the sticker tool mounts as a React island on the tool page only.

## Commands

```sh
npm run dev -w @stiksound/site        # local dev server
npm run build -w @stiksound/site      # astro build, then scripts/check-site.mjs
npx wrangler pages dev apps/site/dist # preview with Cloudflare's _headers, _redirects and slash rules
node apps/site/scripts/render-images.mjs  # regenerate the hero and og.webp
```

`scripts/check-site.mjs` fails the build when a page has more or fewer than one `<h1>`, a title that differs from `src/data/pages.ts`, a wrong canonical, an internal link without a trailing slash, a non-WebP/AVIF image, a service worker registration, or a sitemap that does not list every page.

## Adding or changing a page

Titles, descriptions and URLs live in `src/data/pages.ts`. The layout, the check script and the language links all read from it. Do not reword the fixed titles there.

## Deploy (Cloudflare Pages)

The workflow `.github/workflows/site.yml` builds and uploads `apps/site/dist` with `wrangler pages deploy`. It is a plain static upload: no adapter, no `_worker.js`, no Pages Functions.

One-time setup in Cloudflare:

1. Add `stiksound.app` as a zone and point the registrar's nameservers to the two Cloudflare nameservers it shows.
2. Create a Pages project named `stiksound` (Direct Upload).
3. Create an API token with the **Cloudflare Pages: Edit** permission. Add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as repository secrets.
4. In the Pages project, add the custom domain `stiksound.app`.
5. Add a DNS record `www` (proxied) and a Redirect Rule: hostname equals `www.stiksound.app` → `https://stiksound.app${http.request.uri.path}`, status 301, preserve query string.
6. Keep these zone features off, because they inject scripts into the HTML: **Rocket Loader** (breaks the tool island's hydration), **Email Address Obfuscation**, and **Web Analytics** automatic setup. The privacy page states that the site loads no third-party scripts.

Acceptance after each deploy:

```sh
curl -s https://stiksound.app/ | grep -o "<title>.*</title>"
curl -s https://stiksound.app/ | grep -c "<h1"
curl -s https://stiksound.app/robots.txt
curl -s https://stiksound.app/sitemap.xml | grep -c "<loc>"
curl -sI https://stiksound.app/privacidad/ | head -1
curl -sI https://www.stiksound.app/ | head -1
```
