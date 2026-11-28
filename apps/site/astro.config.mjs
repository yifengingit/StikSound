import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { fileURLToPath } from "node:url";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { PAGES, hreflangs } from "./src/data/pages.ts";

const pkg = (name) => fileURLToPath(new URL(`../../packages/${name}/src/index.ts`, import.meta.url));

/** One urlset at /sitemap.xml, one <url> per line so `grep -c "<loc>"` counts pages. */
const singleSitemap = {
  name: "single-sitemap",
  hooks: {
    "astro:build:done": ({ dir }) => {
      const out = (f) => fileURLToPath(new URL(f, dir));
      if (existsSync(out("sitemap-1.xml"))) throw new Error("sitemap split into chunks; keep the index");
      const xml = readFileSync(out("sitemap-0.xml"), "utf8");
      writeFileSync(out("sitemap.xml"), xml.replaceAll("<url>", "\n<url>").replace("</urlset>", "\n</urlset>\n"));
      rmSync(out("sitemap-0.xml"));
      rmSync(out("sitemap-index.xml"));
    }
  }
};

export default defineConfig({
  site: "https://stiksound.app",
  output: "static",
  trailingSlash: "always",
  build: {
    format: "directory",
    assets: "assets"
  },
  integrations: [
    react(),
    sitemap({
      serialize(item) {
        const page = Object.entries(PAGES).find(([, p]) => new URL(p.path, item.url).href === item.url);
        const links = page ? hreflangs(page[0]).map((h) => ({ lang: h.lang, url: h.href })) : [];
        return links.length ? { ...item, links } : item;
      }
    }),
    singleSitemap
  ],
  vite: {
    resolve: {
      alias: {
        "@stiksound/core": pkg("core"),
        "@stiksound/media-web": pkg("media-web"),
        "@stiksound/ui": pkg("ui")
      }
    }
  }
});
