#!/usr/bin/env node
/**
 * Turns a video clip into the files a scroll-played footage section needs.
 *
 *   node scripts/footage.mjs <clip.mp4> <name> [--start 0] [--end 8] [--frames 96] [--width 1440] [--look 1.15,1.3]
 *
 * --look contrast,saturation: lifts flat (log-like) drone footage. 1,1 leaves it as shot.
 * --quality 50: frame quality (AVIF, 0 to 100). Lower it for busy pictures such as sparkling water.
 * --denoise: smooths fine noise (water, sky), which makes files much smaller.
 * --loop-seconds 8: length of the phone loop.
 * --loop-crf 27: phone loop compression (higher is smaller and softer).
 *
 * Writes public/v3-static/footage/<name>/:
 *   f/000.avif …  frames the desktop section scrubs through as the visitor scrolls
 *   poster.webp   still used before the frames load, and when motion is off
 *   loop.mp4      short, silent, looping clip for phones and tablets
 *   meta.json     frame count and size, read by lib/footage.ts at build time
 *
 * Needs ffmpeg on the PATH. Re-running replaces the folder.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const [input, name, ...rest] = process.argv.slice(2);
if (!input || !name || !/^[a-z0-9-]+$/.test(name)) {
  console.error("Usage: node scripts/footage.mjs <clip.mp4> <name> [--start s] [--end s] [--frames n] [--width px]");
  process.exit(1);
}
const opt = Object.fromEntries(
  rest.flatMap((a, i) => (a.startsWith("--") ? [[a.slice(2), isNaN(rest[i + 1]) ? rest[i + 1] : Number(rest[i + 1])]] : [])),
);
const [contrast, saturation] = String(opt.look ?? "1,1").split(",").map(Number);
const look =
  (contrast === 1 && saturation === 1 ? "" : `eq=contrast=${contrast}:saturation=${saturation},`) +
  ("denoise" in opt ? "hqdn3d=4:3:8:6," : "");
const quality = opt.quality || 50;
const loopSeconds = opt["loop-seconds"] || 8;
const loopCrf = opt["loop-crf"] || 27;
const frames = opt.frames || 96;
const width = opt.width || 1440;

const probe = (args) => execFileSync("ffprobe", ["-v", "error", ...args, resolve(input)]).toString().trim();
const duration = Number(probe(["-show_entries", "format=duration", "-of", "csv=p=0"]));
const start = opt.start || 0;
const end = Math.min(opt.end || duration, duration);
const span = end - start;
if (!(span > 0.5)) throw new Error(`Nothing to use between ${start}s and ${end}s (clip is ${duration.toFixed(1)}s).`);

// The main site's folder: v3/scripts/../..
const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const out = join(root, "public", "v3-static", "footage", name);
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "f"), { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), "footage-"));

try {
  // Evenly spaced frames across the chosen span, scaled to the target width.
  const ffmpeg = (args) => execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });
  ffmpeg([
    "-ss", String(start), "-t", String(span), "-i", resolve(input),
    "-vf", `${look}fps=${frames / span},scale=${width}:-2:flags=lanczos`,
    "-frames:v", String(frames), join(tmp, "%03d.png"),
  ]);
  const pngs = readdirSync(tmp).filter((f) => f.endsWith(".png")).sort();
  let size;
  for (const [i, f] of pngs.entries()) {
    const img = sharp(join(tmp, f));
    size ??= await img.metadata();
    await img.avif({ quality, effort: 4 }).toFile(join(out, "f", `${String(i).padStart(3, "0")}.avif`));
  }
  await sharp(join(tmp, pngs[Math.floor(pngs.length * 0.3)]))
    .webp({ quality: 78 })
    .toFile(join(out, "poster.webp"));

  // Phones: a few seconds, 960 px wide, no sound, starts playing before it has fully downloaded.
  ffmpeg([
    "-ss", String(start), "-t", String(Math.min(span, loopSeconds)), "-i", resolve(input),
    "-an", "-vf", `${look}scale=960:-2:flags=lanczos,fps=30`, "-c:v", "libx264", "-profile:v", "high",
    "-pix_fmt", "yuv420p", "-crf", String(loopCrf), "-preset", "slow", "-movflags", "+faststart", join(out, "loop.mp4"),
  ]);

  const meta = { frames: pngs.length, width: size.width, height: size.height };
  writeFileSync(join(out, "meta.json"), JSON.stringify(meta, null, 2) + "\n");
  const kb = (dir) => readdirSync(dir).reduce((n, f) => n + execFileSync("stat", ["-f%z", join(dir, f)]).toString() / 1, 0) / 1024;
  console.log(`public/v3-static/footage/${name}: ${meta.frames} frames at ${meta.width}x${meta.height}, ${Math.round(kb(join(out, "f")))} KB of frames`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
