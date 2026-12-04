"use client";

import { useEffect, useRef, useState } from "react";

/** Silent loop that plays only while on screen and only when motion is welcome. */
export default function LoopVideo({ src, poster, className = "" }: { src: string; poster: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const video = ref.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !still.matches) {
          video.preload = "auto";
          video.play().catch(() => {});
        } else video.pause();
      },
      { threshold: 0.15 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-hidden="true"
      onPlaying={() => setOn(true)}
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${on ? "" : "opacity-0"} ${className}`}
    />
  );
}
