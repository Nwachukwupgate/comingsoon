"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type RefObject } from "react";
import ArtPicture from "@v3/components/ui/ArtPicture";
import LoopVideo from "./LoopVideo";
import type { Reel, View } from "@v3/lib/reel";
import { useCanWebGL, useMotionMode } from "@v3/lib/useMotionMode";

const FootageCanvas = dynamic(() => import("./FootageCanvas"), { ssr: false });

type Props = {
  reels: Reel[];
  view: RefObject<View>;
  alt: string;
  /** Phone crop of the first still, when there is one. */
  mobile?: string;
  eager?: boolean;
  className?: string;
  tone?: "light" | "dark";
};

/**
 * Real pictures that move.
 * Desktop with motion on: footage played by scrolling, drawn with WebGL.
 * Phones and tablets: the clip loops silently while it is in view.
 * Reduced motion, no JavaScript, or no WebGL: the still.
 */
export default function Footage({ reels, view, alt, mobile, eager, className = "", tone }: Props) {
  const scroll = useMotionMode() === "scroll";
  const can = useCanWebGL();
  const root = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const first = reels[0];

  // Start loading only when the section is about to appear.
  useEffect(() => {
    if (!root.current) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "120% 0px" });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  const live = scroll && can && !failed && (near || ready);
  return (
    <div ref={root} className={`absolute inset-0 overflow-hidden ${className}`}>
      <ArtPicture
        desktop={first.poster}
        mobile={first.frames ? first.poster : (mobile ?? first.poster)}
        alt={alt}
        eager={eager}
        className={`object-cover transition-opacity duration-700 ${live && ready ? "opacity-0" : ""}`}
      />
      {!scroll && first.loop && <LoopVideo src={first.loop} poster={first.poster} />}
      {live && (
        <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "" : "opacity-0"}`}>
          <FootageCanvas reels={reels} view={view} tone={tone} onReady={() => setReady(true)} onFail={() => setFailed(true)} />
        </div>
      )}
    </div>
  );
}
