/** What a footage section plays: real filmed frames when the clip has been
    converted (scripts/footage.mjs), otherwise a single photograph. */
export type Reel = {
  /** Shown before frames load, when motion is off, and as the only picture when there are no frames. */
  poster: string;
  /** Scroll-played frames: `${base}/000.avif` … */
  frames?: { base: string; count: number; width: number; height: number };
  /** Short silent clip for phones and tablets. */
  loop?: string;
  /** Part of the picture to keep in view when it is cropped, 0 to 1 from top left. */
  focus?: [number, number];
  /** Extra zoom for this picture, about `focus`. Use it to move the subject clear of the text. */
  scale?: number;
};

/** What the canvas shows now. Written by the section's scroll timeline, read each frame. */
export type View = {
  /** Reel on screen, and how far through it (0 to 1). */
  a: number;
  at: number;
  /** Reel coming in, how far through it, and how far the change has got (0 to 1). */
  b: number;
  bt: number;
  mix: number;
  /** Slow push in: 1 is the plain crop. */
  zoom: number;
  /** Scroll speed, about -1 to 1. Adds a little colour split when the visitor scrolls fast. */
  vel: number;
};

export const startView = (): View => ({ a: 0, at: 0, b: 0, bt: 0, mix: 0, zoom: 1, vel: 0 });

export const frameUrl = (reel: Reel, i: number) => `${reel.frames!.base}/${String(i).padStart(3, "0")}.avif`;
