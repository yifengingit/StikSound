import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, relative, extname } from "node:path";
import { fileURLToPath } from "node:url";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const SITE = "https://stiksound.app";
const strict = process.argv.includes("--strict");
const failures = [];
const pending = new Set();
const fail = (msg) => failures.push(msg);

const registrySrc = readFileSync(new URL("../src/data/pages.ts", import.meta.url), "utf8");
const registry = [...registrySrc.matchAll(/path: "([^"]+)",\s*title:\s*"([^"]+)"/g)].map(([, path, title]) => ({ path, title }));
const registryPaths = new Set(registry.map((p) => p.path));

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]
  );
}

const files = walk(dist);
const htmlFiles = files.filter((f) => f.endsWith(".html"));
const pathOf = (file) => {
  const rel = "/" + relative(dist, file).replaceAll("\\", "/");
  if (rel === "/404.html") return "/404/";
  return rel.replace(/index\.html$/, "");
};
const builtPaths = new Set(htmlFiles.map(pathOf));
const titles = new Map();
const hreflangMap = new Map();
const descriptions = new Map();

for (const file of htmlFiles) {
  const path = pathOf(file);
  const html = readFileSync(file, "utf8");
  const where = `${path}:`;

  const h1 = html.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1 !== 1) fail(`${where} expected exactly 1 <h1>, found ${h1}`);

  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const expected = registry.find((p) => p.path === path)?.title;
  if (!expected) fail(`${where} page is not in src/data/pages.ts`);
  else if (title !== expected) fail(`${where} title "${title}" differs from registry "${expected}"`);
  if (titles.has(title)) fail(`${where} duplicate title shared with ${titles.get(title)}`);
  titles.set(title, path);

  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  if (descriptions.has(description)) fail(`${where} duplicate description shared with ${descriptions.get(description)}`);
  descriptions.set(description, path);

  if (!html.includes('class="key-facts"')) fail(`${where} missing the compatibility / privacy / 5s-10s block`);
  for (const [, src] of html.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)) {
    if (!src.startsWith("/")) fail(`${where} third-party script ${src}`);
  }

  hreflangMap.set(SITE + path, [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], m[2]]));

  const noindex = html.includes('name="robots" content="noindex"');
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!noindex && canonical !== SITE + path) fail(`${where} canonical ${canonical} should be ${SITE + path}`);

  for (const tag of ['name="description"', 'property="og:title"', 'property="og:description"', 'property="og:image"', 'name="twitter:card"']) {
    if (!html.includes(tag)) fail(`${where} missing meta ${tag}`);
  }

  for (const [, href] of html.matchAll(/<a [^>]*href="([^"]+)"/g)) {
    if (!href.startsWith("/") || href.startsWith("//")) continue;
    const bare = href.split("#")[0];
    if (extname(bare)) {
      if (!existsSync(join(dist, bare))) fail(`${where} link to missing file ${href}`);
      continue;
    }
    if (!bare.endsWith("/")) fail(`${where} internal link without trailing slash: ${href}`);
    else if (!builtPaths.has(bare)) {
      if (registryPaths.has(bare)) pending.add(bare);
      else fail(`${where} broken internal link ${href}`);
    }
  }

  const firstImg = html.match(/<img [^>]*>/)?.[0];
  if (firstImg && !firstImg.includes('fetchpriority="high"')) fail(`${where} first image lacks fetchpriority="high"`);
  for (const [, img] of html.matchAll(/<img [^>]*src="([^"]+)"/g)) {
    if (!/\.(webp|avif)(\?|$)/.test(img)) fail(`${where} image ${img} is not WebP/AVIF`);
  }
}

for (const file of files.filter((f) => /\.(html|js)$/.test(f))) {
  const text = readFileSync(file, "utf8");
  if (text.includes("serviceWorker.register")) fail(`${relative(dist, file)} registers a service worker`);
}

for (const [page, links] of hreflangMap) {
  if (!links.length) continue;
  if (!links.some(([, href]) => href === page)) fail(`${page} hreflang set does not include itself`);
  if (!links.some(([lang]) => lang === "x-default")) fail(`${page} hreflang lacks x-default`);
  for (const [, href] of links) {
    const back = hreflangMap.get(href);
    if (!back?.some(([, h]) => h === page)) fail(`${page} → ${href} hreflang is not reciprocal`);
  }
}

const island = readFileSync(new URL("../src/islands/StikSoundTool.tsx", import.meta.url), "utf8");
if (!island.includes("checkForUpdate={false}")) fail("StikSoundTool must pass checkForUpdate={false}: the update check calls api.github.com");

const sitemapFile = join(dist, "sitemap.xml");
if (!existsSync(sitemapFile)) fail("dist/sitemap.xml missing");
else {
  const locs = [...readFileSync(sitemapFile, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const want = [...builtPaths].filter((p) => p !== "/404/").map((p) => SITE + p).sort();
  if (JSON.stringify([...locs].sort()) !== JSON.stringify(want)) fail(`sitemap locs ${JSON.stringify(locs)} != pages ${JSON.stringify(want)}`);
}

const robots = readFileSync(join(dist, "robots.txt"), "utf8");
if (!robots.includes(`Sitemap: ${SITE}/sitemap.xml`)) fail("robots.txt lacks the Sitemap line");

for (const p of pending) (strict ? fail : (m) => console.warn(`warn  ${m}`))(`${p} is linked but not built yet`);
for (const f of failures) console.error(`FAIL  ${f}`);
console.log(`check-site: ${htmlFiles.length} pages, ${failures.length} failures, ${pending.size} pending pages`);
if (failures.length) process.exit(1);
