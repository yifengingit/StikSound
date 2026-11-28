import sharp from "sharp";
import { mkdirSync } from "node:fs";

const sticker = (x, y, s) => `
  <g transform="translate(${x} ${y}) scale(${s})">
    <rect x="0" y="0" width="400" height="400" rx="64" fill="#1b1f27" stroke="#2c3340" stroke-width="6"/>
    <circle cx="200" cy="190" r="120" fill="#ffd34d"/>
    <circle cx="158" cy="160" r="16" fill="#1b1f27"/>
    <circle cx="242" cy="160" r="16" fill="#1b1f27"/>
    <path d="M140 220 Q200 285 260 220" stroke="#1b1f27" stroke-width="16" fill="none" stroke-linecap="round"/>
    <g transform="translate(286 286)">
      <circle cx="44" cy="44" r="58" fill="#25d366"/>
      <path d="M18 32 h16 l20 -16 v56 l-20 -16 h-16 z" fill="#062b14"/>
      <path d="M64 28 q14 16 0 32" stroke="#062b14" stroke-width="7" fill="none" stroke-linecap="round"/>
    </g>
    <rect x="24" y="24" width="92" height="44" rx="22" fill="#25d366"/>
    <text x="70" y="55" font-family="Helvetica, Arial, sans-serif" font-size="26" font-weight="700" fill="#062b14" text-anchor="middle">10s</text>
  </g>`;

const wave = (x, y, n) =>
  Array.from({ length: n }, (_, i) => {
    const h = 18 + Math.round(52 * Math.abs(Math.sin(i * 0.9)));
    return `<rect x="${x + i * 16}" y="${y - h / 2}" width="9" height="${h}" rx="4" fill="#25d366" opacity="0.85"/>`;
  }).join("");

const hero = `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="840" viewBox="0 0 840 840">
  <rect width="840" height="840" fill="#151922"/>
  ${sticker(170, 150, 1.25)}
  ${wave(190, 740, 29)}
</svg>`;

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#111318"/>
  ${sticker(800, 140, 0.88)}
  <text x="80" y="230" font-family="Helvetica, Arial, sans-serif" font-size="64" font-weight="800" fill="#f3f5f8">Stickers con sonido</text>
  <text x="80" y="315" font-family="Helvetica, Arial, sans-serif" font-size="56" font-weight="700" fill="#25d366">para WhatsApp</text>
  <text x="80" y="400" font-family="Helvetica, Arial, sans-serif" font-size="32" fill="#a7b0bf">Gratis · 5 o 10 segundos · 100% local</text>
  <text x="80" y="520" font-family="Helvetica, Arial, sans-serif" font-size="34" font-weight="700" fill="#f3f5f8">stiksound.app</text>
</svg>`;

mkdirSync("src/assets", { recursive: true });
await sharp(Buffer.from(hero)).png().toFile("src/assets/hero.png");
await sharp(Buffer.from(og)).webp({ quality: 85 }).toFile("public/og.webp");
console.log("wrote src/assets/hero.png and public/og.webp");
