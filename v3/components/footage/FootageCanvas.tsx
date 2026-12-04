"use client";

import { useEffect, useRef, type RefObject } from "react";
import {
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  Vector2,
  WebGLRenderer,
} from "three";
import { frameUrl, type Reel, type View } from "@v3/lib/reel";

type Props = {
  reels: Reel[];
  view: RefObject<View>;
  /** Called once the first picture is on screen. */
  onReady?: () => void;
  /** Called if WebGL fails, so the section can keep its still. */
  onFail?: () => void;
  /** "light" keeps the picture clean on light sections; "dark" grades it deeper. */
  tone?: "light" | "dark";
};

const vertex = /* glsl */ `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const fragment = /* glsl */ `
precision highp float;
uniform sampler2D tA, tB;
uniform vec2 sizeA, sizeB, focusA, focusB, res, mouse;
uniform float mixv, zoom, vel, seed, tone, scaleA, scaleB;
varying vec2 vUv;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

// Crops the picture to fill the canvas, keeping 'focus' in view, then pushes in
// towards the focus point.
vec2 cover(vec2 uv, vec2 size, vec2 focus, float z) {
  vec2 fit = res / (size * max(res.x / size.x, res.y / size.y));
  vec2 start = (1.0 - fit) * focus;
  vec2 p = start + uv * fit;
  vec2 anchor = start + fit * focus;
  return anchor + (p - anchor) / z + mouse * 0.012 * fit / z;
}

vec3 sampleSplit(sampler2D t, vec2 p) {
  vec2 d = vec2(vel * 0.0035, 0.0);
  return vec3(texture2D(t, p + d).r, texture2D(t, p).g, texture2D(t, p - d).b);
}

void main() {
  vec2 uv = vUv;
  // A slightly slanted wipe with a soft, lightly feathered edge.
  float n = noise(uv * vec2(2.0, 9.0) + seed) - 0.5;
  float edge = uv.x * 0.85 + (1.0 - uv.y) * 0.15 + n * 0.06;
  float p = mixv * 1.2 - 0.1;
  float m = smoothstep(edge - 0.05, edge, p);
  float glow = exp(-abs(p - edge + 0.025) * 70.0) * sin(mixv * 3.14159);

  vec2 pa = cover(uv + vec2(m * 0.035, 0.0), sizeA, focusA, zoom * scaleA);
  vec2 pb = cover(uv - vec2((1.0 - m) * 0.035, 0.0), sizeB, focusB, zoom * scaleB * (1.06 - 0.06 * mixv));
  vec3 col = mix(sampleSplit(tA, pa), sampleSplit(tB, pb), m);

  // A thin line of warm light along the wipe, in the brand orange.
  col += vec3(1.0, 0.52, 0.16) * glow * 0.55;
  // Gentle grade: deeper navy shadows, a touch of contrast. Lighter on light sections.
  col = mix(col, col * vec3(0.86, 0.92, 1.04), 0.35 * tone * (1.0 - smoothstep(0.0, 0.6, dot(col, vec3(0.299, 0.587, 0.114)))));
  col = (col - 0.5) * (1.0 + 0.05 * tone) + 0.5;
  // Vignette and fine grain.
  vec2 v = uv - 0.5;
  col *= 1.0 - dot(v, v) * 0.42 * tone;
  col += (hash(uv * res + seed) - 0.5) * 0.028;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

/** Pictures decoded at once. Each full frame is several megabytes once decoded. */
const keep = 18;
const parallel = 6;

type Slot = { reel: number; frame: number };
const key = (r: number, f: number) => `${r}:${f}`;

/**
 * Plays real footage as the visitor scrolls. Frames are downloaded compressed,
 * coarse ones first, and only the ones near the scroll position are decoded.
 * Redraws only when something has changed.
 */
export default function FootageCanvas({ reels, view, onReady, onFail, tone = "dark" }: Props) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current!;
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: false, alpha: false, powerPreference: "high-performance" });
    } catch {
      onFail?.();
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.outputColorSpace = SRGBColorSpace;
    const canvas = renderer.domElement;
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
    el.appendChild(canvas);

    // three.js keeps a texture's first size, so a picture of another size needs a new texture.
    const makeTexture = () => {
      const t = new Texture();
      t.flipY = false;
      t.colorSpace = SRGBColorSpace;
      t.generateMipmaps = false;
      return t;
    };
    const u = {
      tA: { value: makeTexture() },
      tB: { value: makeTexture() },
      sizeA: { value: new Vector2(16, 9) },
      sizeB: { value: new Vector2(16, 9) },
      focusA: { value: new Vector2(0.5, 0.5) },
      focusB: { value: new Vector2(0.5, 0.5) },
      res: { value: new Vector2(1, 1) },
      mouse: { value: new Vector2() },
      mixv: { value: 0 },
      zoom: { value: 1 },
      vel: { value: 0 },
      seed: { value: Math.random() * 10 },
      tone: { value: tone === "dark" ? 1 : 0.3 },
      scaleA: { value: 1 },
      scaleB: { value: 1 },
    };
    const scene = new Scene();
    scene.add(new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({ uniforms: u, vertexShader: vertex, fragmentShader: fragment })));
    const camera = new OrthographicCamera();

    // ---- Loading -------------------------------------------------------------
    const abort = new AbortController();
    const blobs = new Map<string, Blob>();
    const posters: (ImageBitmap | undefined)[] = [];
    const decoded = new Map<string, ImageBitmap>();
    const decoding = new Set<string>();
    let dirty = true;
    let disposed = false;

    const bitmap = (blob: Blob) => createImageBitmap(blob, { imageOrientation: "flipY" });
    const get = (url: string) => fetch(url, { signal: abort.signal }).then((r) => (r.ok ? r.blob() : Promise.reject(r.status)));

    // Posters first: something real is on screen straight away.
    reels.forEach((reel, r) =>
      get(reel.poster)
        .then(bitmap)
        .then((b) => {
          if (disposed) return b.close();
          posters[r] = b;
          dirty = true;
        })
        .catch(() => {}),
    );

    // Then frames, coarse to fine, so scrubbing works early and gets smoother.
    const queue: Slot[] = [];
    const seen = new Set<string>();
    for (const step of [24, 8, 4, 2, 1]) {
      reels.forEach((reel, r) => {
        for (let f = 0; reel.frames && f < reel.frames.count; f += step) {
          if (!seen.has(key(r, f))) {
            seen.add(key(r, f));
            queue.push({ reel: r, frame: f });
          }
        }
      });
    }
    let running = 0;
    const pump = () => {
      while (running < parallel && queue.length && !disposed) {
        // Prefer the reel on screen.
        const now = view.current!.mix > 0.5 ? view.current!.b : view.current!.a;
        const i = Math.max(0, queue.findIndex((s) => s.reel === now));
        const [slot] = queue.splice(i, 1);
        running++;
        get(frameUrl(reels[slot.reel], slot.frame))
          .then((b) => {
            blobs.set(key(slot.reel, slot.frame), b);
            dirty = true;
          })
          .catch(() => {})
          .finally(() => {
            running--;
            pump();
          });
      }
    };
    pump();

    const decode = (r: number, f: number) => {
      const k = key(r, f);
      const blob = blobs.get(k);
      if (!blob || decoded.has(k) || decoding.has(k)) return;
      decoding.add(k);
      bitmap(blob)
        .then((b) => {
          if (disposed) return b.close();
          decoded.set(k, b);
          // Forget the least recently used pictures, never the ones on screen.
          for (const [old, ob] of decoded) {
            if (decoded.size <= keep) break;
            if (ob === shownA || ob === shownB) continue;
            ob.close();
            decoded.delete(old);
          }
          dirty = true;
        })
        .catch(() => {})
        .finally(() => decoding.delete(k));
    };

    /** The best picture available for this reel and position. */
    const pick = (r: number, t: number): ImageBitmap | undefined => {
      const frames = reels[r]?.frames;
      if (!frames) return posters[r];
      const want = Math.round(Math.min(Math.max(t, 0), 1) * (frames.count - 1));
      // Decode what is wanted and a little ahead in both directions.
      for (const d of [0, 1, -1, 2, -2, 4]) {
        const f = want + d;
        if (f >= 0 && f < frames.count) decode(r, f);
      }
      for (let d = 0; d < frames.count; d++) {
        for (const f of [want - d, want + d]) {
          const k = key(r, f);
          const near = decoded.get(k);
          if (!near) continue;
          // Mark as recently used.
          decoded.delete(k);
          decoded.set(k, near);
          return near;
        }
      }
      return posters[r];
    };

    // ---- Drawing -------------------------------------------------------------
    let shownA: ImageBitmap | undefined;
    let shownB: ImageBitmap | undefined;
    let ready = false;
    const last = { a: -1, b: -1, mix: -1, zoom: -1, vel: 0 };
    const mouse = new Vector2();
    const mouseTarget = new Vector2();

    const show = (slot: { value: Texture }, size: Vector2, b: ImageBitmap) => {
      if (slot.value.image && (b.width !== size.x || b.height !== size.y)) {
        slot.value.dispose();
        slot.value = makeTexture();
      }
      slot.value.image = b;
      slot.value.needsUpdate = true;
      size.set(b.width, b.height);
    };

    const draw = () => {
      const v = view.current!;
      const a = pick(v.a, v.at);
      const b = v.mix > 0.001 ? pick(v.b, v.bt) : undefined;
      if (a && a !== shownA) {
        show(u.tA, u.sizeA.value, a);
        shownA = a;
        dirty = true;
      }
      if (b && b !== shownB) {
        show(u.tB, u.sizeB.value, b);
        shownB = b;
        dirty = true;
      }
      const fa = reels[v.a]?.focus ?? [0.5, 0.5];
      const fb = reels[v.b]?.focus ?? [0.5, 0.5];
      u.focusA.value.set(fa[0], 1 - fa[1]);
      u.focusB.value.set(fb[0], 1 - fb[1]);
      u.scaleA.value = reels[v.a]?.scale ?? 1;
      u.scaleB.value = reels[v.b]?.scale ?? 1;
      mouse.lerp(mouseTarget, 0.06);
      const vel = last.vel + (Math.max(-1, Math.min(1, v.vel)) - last.vel) * 0.15;
      // Scroll speed is only reported while scrolling: let it die away here.
      v.vel *= 0.85;
      if (Math.abs(v.vel) < 1e-3) v.vel = 0;
      const moving = Math.abs(mouse.x - u.mouse.value.x) + Math.abs(mouse.y - u.mouse.value.y) > 1e-4 || Math.abs(vel - last.vel) > 1e-4 || Math.abs(vel) > 1e-3;
      if (!shownA || (!dirty && !moving && v.a === last.a && v.b === last.b && v.mix === last.mix && v.zoom === last.zoom)) return;
      u.mouse.value.copy(mouse);
      u.mixv.value = shownB ? v.mix : 0;
      u.zoom.value = v.zoom;
      u.vel.value = vel;
      Object.assign(last, { a: v.a, b: v.b, mix: v.mix, zoom: v.zoom, vel });
      dirty = false;
      renderer.render(scene, camera);
      if (!ready) {
        ready = true;
        onReady?.();
      }
    };

    let frame = 0;
    let visible = false;
    const loop = () => {
      draw();
      frame = visible ? requestAnimationFrame(loop) : 0;
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(loop);
    });
    io.observe(el);

    const ro = new ResizeObserver(() => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      u.res.value.set(w, h);
      dirty = true;
    });
    ro.observe(el);

    const onMove = (e: PointerEvent) => {
      mouseTarget.set(e.clientX / innerWidth - 0.5, 0.5 - e.clientY / innerHeight);
    };
    addEventListener("pointermove", onMove, { passive: true });
    const onLost = (e: Event) => {
      e.preventDefault();
      onFail?.();
    };
    canvas.addEventListener("webglcontextlost", onLost);

    return () => {
      disposed = true;
      abort.abort();
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      removeEventListener("pointermove", onMove);
      canvas.removeEventListener("webglcontextlost", onLost);
      decoded.forEach((b) => b.close());
      posters.forEach((b) => b?.close());
      u.tA.value.dispose();
      u.tB.value.dispose();
      renderer.dispose();
      canvas.remove();
    };
    // Reels are fixed for the life of a section.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={host} aria-hidden="true" className="absolute inset-0" />;
}
