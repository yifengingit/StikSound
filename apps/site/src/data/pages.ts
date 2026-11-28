export const SITE_URL = "https://stiksound.app";
export const CONTACT_EMAIL = "hola@stiksound.app";

export type Lang = "es" | "en";
type PagePath = "/" | `/${string}/`;

export interface PageMeta {
  lang: Lang;
  path: PagePath;
  title: string;
  description: string;
  /** Kept out of the sitemap and marked noindex. */
  noindex?: boolean;
}

/**
 * The single source of truth for every URL, title and description on the site.
 * Titles and paths are fixed by the SEO brief and must not be reworded.
 */
export const PAGES = {
  home: {
    lang: "es",
    path: "/",
    title: "Stickers con sonido para WhatsApp — crea el tuyo gratis",
    description:
      "Crea stickers con sonido para WhatsApp desde tu navegador: elige una imagen o GIF, ponle hasta 10 segundos de audio y expórtalo. Gratis y sin subir nada."
  },
  tool: {
    lang: "es",
    path: "/crear-stickers-con-sonido/",
    title: "Crear stickers con sonido para WhatsApp (5 y 10 segundos)",
    description:
      "Herramienta gratuita para crear stickers con sonido para WhatsApp: imagen, GIF o video corto más un audio recortado a 5 o 10 segundos. Todo se procesa en tu dispositivo."
  },
  tutorial: {
    lang: "es",
    path: "/como-hacer-stickers-con-sonido-whatsapp/",
    title: "Cómo hacer stickers con sonido en WhatsApp (paso a paso)",
    description:
      "Guía en 6 pasos para hacer stickers con sonido en WhatsApp, con el límite de 10 segundos, qué hacer si no ves la opción de sonido y por qué no funciona en iPhone ni en PC."
  },
  gallery: {
    lang: "es",
    path: "/stickers/",
    title: "Ejemplos de stickers con sonido — StikSound",
    description: "Ejemplos de stickers con sonido hechos con StikSound. Escúchalos y crea el tuyo con la misma herramienta."
  },
  privacy: {
    lang: "es",
    path: "/privacidad/",
    title: "Privacidad — StikSound",
    description:
      "StikSound procesa tus imágenes y audios en tu navegador. No subimos tus archivos, no usamos cookies ni scripts de terceros."
  },
  terms: {
    lang: "es",
    path: "/terminos/",
    title: "Términos de uso — StikSound",
    description:
      "Condiciones de uso de StikSound. StikSound no es un producto oficial de WhatsApp ni de Meta."
  },
  about: {
    lang: "es",
    path: "/acerca-de/",
    title: "Acerca de StikSound y contacto",
    description: "Qué es StikSound, de qué proyecto de código abierto parte y cómo contactarnos."
  },
  pricing: {
    lang: "es",
    path: "/precios/",
    title: "Precios — StikSound es gratis",
    description: "StikSound es gratis, no necesita registro y procesa todo en tu dispositivo."
  },
  homeEn: {
    lang: "en",
    path: "/en/",
    title: "WhatsApp Stickers With Sound — Make Yours Free",
    description:
      "Make WhatsApp stickers with sound in your browser: pick an image or GIF, add up to 10 seconds of audio and export it. Free, and nothing is uploaded."
  },
  privacyEn: {
    lang: "en",
    path: "/en/privacy/",
    title: "Privacy — StikSound",
    description:
      "StikSound processes your images and audio in your browser. We do not upload your files and use no cookies or third-party scripts."
  },
  termsEn: {
    lang: "en",
    path: "/en/terms/",
    title: "Terms of Use — StikSound",
    description: "Terms of use for StikSound. StikSound is not an official WhatsApp or Meta product."
  },
  aboutEn: {
    lang: "en",
    path: "/en/about/",
    title: "About StikSound and Contact",
    description: "What StikSound is, which open-source project it builds on, and how to reach us."
  },
  notFound: {
    lang: "es",
    path: "/404/",
    title: "Página no encontrada — StikSound",
    description: "Esta página no existe. Vuelve al inicio o mira los ejemplos de stickers con sonido.",
    noindex: true
  }
} as const satisfies Record<string, PageMeta>;

export type PageId = keyof typeof PAGES;

/** Each pair is the same page in Spanish and English. Drives hreflang tags, sitemap alternates and the language link. */
export const ALTERNATES: readonly (readonly [es: PageId, en: PageId])[] = [
  ["home", "homeEn"],
  ["privacy", "privacyEn"],
  ["terms", "termsEn"],
  ["about", "aboutEn"]
];

export function alternateOf(id: PageId): PageId | undefined {
  const pair = ALTERNATES.find((p) => p.includes(id));
  return pair && (pair[0] === id ? pair[1] : pair[0]);
}

/** hreflang links for a page: itself, its translation, and x-default pointing at the Spanish page. */
export function hreflangs(id: PageId): { lang: string; href: string }[] {
  const pair = ALTERNATES.find((p) => p.includes(id));
  if (!pair) return [];
  const [es, en] = pair;
  return [
    { lang: "es", href: absoluteUrl(PAGES[es].path) },
    { lang: "en", href: absoluteUrl(PAGES[en].path) },
    { lang: "x-default", href: absoluteUrl(PAGES[es].path) }
  ];
}

export function url(id: PageId): string {
  return PAGES[id].path;
}

export function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).href;
}
