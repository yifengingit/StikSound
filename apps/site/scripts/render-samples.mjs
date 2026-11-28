import sharp from "sharp";
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SAMPLES } from "../src/data/samples.mjs";

const face = ({ bg, skin, mouth }) => `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="80" fill="${bg}"/>
  <circle cx="256" cy="256" r="170" fill="${skin}"/>
  <circle cx="196" cy="214" r="22" fill="#1b1f27"/>
  <circle cx="316" cy="214" r="22" fill="#1b1f27"/>
  ${mouth}
</svg>`;

const out = "public/samples";
const tmp = join(tmpdir(), "stiksound-samples");
mkdirSync(out, { recursive: true });
mkdirSync(tmp, { recursive: true });

for (const s of SAMPLES) {
  const png = join(tmp, `${s.slug}.png`);
  await sharp(Buffer.from(face(s.art))).png().toFile(png);
  await sharp(png).resize(256).webp({ quality: 80 }).toFile(`${out}/${s.slug}.webp`);
  execFileSync("ffmpeg", [
    "-y", "-loglevel", "error",
    "-loop", "1", "-i", png,
    "-f", "lavfi", "-i", `aevalsrc=${s.audio}:s=44100:d=${s.seconds}`,
    "-t", String(s.seconds),
    "-c:v", "libx264", "-tune", "stillimage", "-pix_fmt", "yuv420p", "-r", "15",
    "-c:a", "aac", "-b:a", "96k",
    "-movflags", "+faststart",
    `${out}/${s.slug}.mp4`
  ]);
  console.log(`wrote ${out}/${s.slug}.mp4 and .webp`);
}
rmSync(tmp, { recursive: true, force: true });
