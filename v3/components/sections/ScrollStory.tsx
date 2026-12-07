"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Footage from "@v3/components/footage/Footage";
import { loadGsap } from "@v3/lib/gsap";
import { startView, type Reel } from "@v3/lib/reel";
import { useMotionMode } from "@v3/lib/useMotionMode";

type Props = {
  reel: Reel;
  title: string;
  lead: string;
  points: string[];
  /** Shown last: a testimonial when there is one, otherwise a closing line. */
  closing: ReactNode;
  /** Phone crop of the still, used when there is no footage. */
  mobile?: string;
  imageAlt: string;
};

/**
 * Desktop: the section pins and the footage plays forward as the visitor
 * scrolls, while the story builds up beside it. Phones: the clip loops above the text.
 */
export default function ScrollStory({ reel, title, lead, points, closing, mobile, imageAlt }: Props) {
  const mode = useMotionMode();
  const pin = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const view = useRef(startView());
  const scroll = mode === "scroll";

  useEffect(() => {
    if (!scroll) return;
    let cancelled = false;
    let revert = () => {};
    loadGsap().then(({ gsap }) => {
      if (cancelled || !pin.current) return;
      const ctx = gsap.context(() => {
        const items = Array.from(list.current!.children);
        const tl = gsap.timeline({
          defaults: { ease: "power2.out" },
          scrollTrigger: {
            trigger: pin.current,
            start: "top top",
            end: "+=260%",
            pin: true,
            scrub: 0.9,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              view.current.vel = self.getVelocity() / 5000;
            },
            onToggle: () => {
              view.current.vel = 0;
            },
          },
        });
        tl.to(view.current, { at: 1, zoom: 1.14, duration: 1, ease: "none" }, 0);
        tl.from(intro.current!.lastElementChild, { autoAlpha: 0, y: 40, duration: 0.1 }, 0.05);
        items.forEach((item, i) => tl.from(item, { autoAlpha: 0, x: -32, duration: 0.1 }, 0.22 + i * 0.13));
        tl.from(end.current, { autoAlpha: 0, y: 40, duration: 0.1 }, 0.82);
      });
      revert = () => ctx.revert();
    });
    return () => {
      cancelled = true;
      revert();
      view.current = startView();
    };
  }, [scroll]);

  return (
    <section className="on-dark bg-navy-deep text-white">
      <div
        ref={pin}
        data-mode={mode}
        className="group relative overflow-hidden data-[mode=scroll]:h-[100svh] data-[mode=scroll]:min-h-[35rem]"
      >
        <div className="relative aspect-[16/10] w-full lg:absolute lg:inset-0 lg:aspect-auto lg:h-full">
          <Footage reels={[reel]} view={view} alt={imageAlt} mobile={mobile} className="rtl:-scale-x-100" />
          {/* Keeps the text readable: from the left on desktop, from below on phones. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[linear-gradient(0deg,#041733_0%,rgb(4_23_51/0)_40%)] lg:bg-[linear-gradient(90deg,rgb(4_23_51/0.94)_0%,rgb(4_23_51/0.82)_34%,rgb(4_23_51/0.15)_62%,rgb(4_23_51/0)_80%),linear-gradient(0deg,rgb(4_23_51/0.5)_0%,rgb(4_23_51/0)_30%)] rtl:-scale-x-100"
          />
        </div>
        <div className="wrap relative flex h-full flex-col justify-center pb-16 pt-2 lg:py-24 group-data-[mode=scroll]:lg:pb-8 group-data-[mode=scroll]:lg:pt-[var(--header)]">
          <div className="lg:max-w-[min(33rem,44%)]">
            <div ref={intro}>
              <h2 className="h-section">{title}</h2>
              <p className="lead mt-4">{lead}</p>
            </div>
            <ul ref={list} className="mt-8 space-y-4">
              {points.map((p) => (
                <li key={p} className="border-s-[3px] border-accent ps-5 text-lg font-semibold leading-snug">
                  {p}
                </li>
              ))}
            </ul>
            <div ref={end} className="mt-8">
              {closing}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
