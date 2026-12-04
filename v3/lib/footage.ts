import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Reel } from "./reel";

/**
 * The reel for a footage section. When scripts/footage.mjs has converted a clip
 * into public/v3-static/footage/<name>/, the section plays that real footage as the visitor
 * scrolls. Until then it shows `still`.
 */
export function footage(name: string, still: string, focus?: [number, number], scale?: number): Reel {
  const dir = join(process.cwd(), "public", "v3-static", "footage", name);
  const metaFile = join(dir, "meta.json");
  if (!existsSync(metaFile)) return { poster: still, focus };
  const meta = JSON.parse(readFileSync(metaFile, "utf8")) as { frames: number; width: number; height: number };
  return {
    poster: `/v3-static/footage/${name}/poster.webp`,
    frames: { base: `/v3-static/footage/${name}/f`, count: meta.frames, width: meta.width, height: meta.height },
    loop: existsSync(join(dir, "loop.mp4")) ? `/v3-static/footage/${name}/loop.mp4` : undefined,
    focus,
    scale,
  };
}
