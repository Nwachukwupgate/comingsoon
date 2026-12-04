"use client";

import { ArrowRight, Check } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Icon from "@v3/components/ui/Icon";
import SiteLink from "@v3/components/ui/SiteLink";
import { loadGsap } from "@v3/lib/gsap";
import { startView, type Reel } from "@v3/lib/reel";
import { useCanWebGL, useMotionMode } from "@v3/lib/useMotionMode";

const FootageCanvas = dynamic(() => import("@v3/components/footage/FootageCanvas"), { ssr: false });

export type ServiceStep = {
  key: string;
  href: string;
  icon: string;
  name: string;
  line: string;
  points: string[];
  /** Shown last: a testimonial when there is one, otherwise a key fact. */
  closing: ReactNode;
  image: string;
  /** Footage or photograph played in the card. */
  reel: Reel;
};

type Props = { title: string; lead: string; more: string; steps: ServiceStep[]; children: ReactNode };

/**
 * Desktop: a pinned section. Each service plays in turn as the visitor scrolls:
 * its description, then its highlights, then a testimonial or key fact, while its
 * footage plays in the card and wipes across to the next. Scrolling back reverses it.
 * Everywhere else it renders `children`, the plain cards.
 */
export default function ServiceStory({ title, lead, more, steps, children }: Props) {
  const scroll = useMotionMode() === "scroll";
  return scroll ? <Pinned title={title} lead={lead} more={more} steps={steps} /> : children;
}

/** Scroll spent opening the card to full screen, in screen heights. */
const OPEN = 0.7;

/** Where the card sits before it opens, as clip-path insets of the full section. */
const card = (rtl: boolean) =>
  rtl ? "inset(14% 44.3% 16% 2.3% round 16px)" : "inset(14% 2.3% 16% 44.3% round 16px)";

function Pinned({ title, lead, more, steps }: Omit<Props, "children">) {
  const can3D = useCanWebGL();
  const root = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const view = useRef(startView());
  const jump = useRef<(i: number) => void>(() => {});
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);
  const count = steps.length;

  // Load footage only when the section is about to appear.
  useEffect(() => {
    if (!can3D || !root.current) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: "120% 0px" },
    );
    io.observe(root.current);
    return () => io.disconnect();
  }, [can3D]);

  useEffect(() => {
    let cancelled = false;
    let revert = () => {};
    loadGsap().then(({ gsap, ScrollTrigger }) => {
      const el = pin.current;
      if (cancelled || !el) return;
      const ctx = gsap.context(() => {
        const rtl = document.documentElement.dir === "rtl";
        const total = OPEN + count;
        const q = (sel: string) => el.querySelector<HTMLElement>(sel)!;
        const bars = el.querySelectorAll<HTMLElement>("[data-bar]");
        const tl = gsap.timeline({
          defaults: { ease: "power2.out" },
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: () => `+=${innerHeight * (count * 1.05 + OPEN)}`,
            pin: true,
            scrub: 0.7,
            invalidateOnRefresh: true,
            refreshPriority: 1,
            onUpdate: (self) => {
              const at = Math.max(self.progress * total - OPEN, 0);
              // Each service plays through its footage, then wipes to the next.
              const i = Math.min(Math.floor(at), count - 1);
              const local = Math.min(at - i, 1);
              const wipe = i < count - 1 ? Math.min(Math.max((local - 0.8) / 0.2, 0), 1) : 0;
              Object.assign(view.current, {
                a: i,
                at: local,
                b: Math.min(i + 1, count - 1),
                bt: wipe * 0.12,
                mix: wipe * wipe * (3 - 2 * wipe),
                zoom: 1.02 + local * 0.1,
                vel: self.getVelocity() / 5000,
              });
              bars.forEach((bar, i) => bar.style.setProperty("--p", String(Math.min(Math.max(at - i, 0), 1))));
              setActive(Math.min(Math.floor(at + 0.12), count - 1));
            },
          },
        });

        // The card opens out to fill the screen. Its picture starts centred in
        // the card and slightly smaller, so the subject is in view from the start.
        tl.fromTo(q("[data-frame]"), { clipPath: card(rtl) }, { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: OPEN, ease: "power2.inOut" }, 0);
        tl.fromTo(q("[data-inner]"), { xPercent: rtl ? -21 : 21, scale: 0.82 }, { xPercent: 0, scale: 1, duration: OPEN, ease: "power2.inOut" }, 0);
        tl.to(q("[data-shadow]"), { autoAlpha: 0, duration: 0.12 }, 0);
        tl.to(q("[data-intro]"), { autoAlpha: 0, y: -40, duration: 0.25, ease: "power1.in" }, 0.08);
        tl.fromTo(q("[data-veil]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }, OPEN * 0.45);
        tl.fromTo(el.querySelectorAll("[data-chrome]"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.18 }, OPEN - 0.18);

        el.querySelectorAll<HTMLElement>("[data-step]").forEach((step, i) => {
          const part = (name: string) => step.querySelector<HTMLElement>(`[data-part="${name}"]`)!;
          const still = el.querySelector(`[data-still="${i}"]`);
          const last = i === count - 1;
          const at = OPEN + i;
          tl.fromTo(step, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.12 }, at - (i ? 0.06 : 0.12));
          if (i > 0) tl.fromTo(still, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.16 }, at - 0.16);
          tl.fromTo(still, { scale: 1 }, { scale: 1.14, duration: 1, ease: "none" }, at);
          tl.from(part("points").children, { autoAlpha: 0, x: rtl ? 28 : -28, duration: 0.07, stagger: 0.055 }, at + 0.12);
          tl.to(part("points"), { autoAlpha: 0, y: -24, duration: 0.06 }, at + 0.44);
          tl.fromTo(part("closing"), { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 0.08 }, at + 0.49);
          if (!last) {
            tl.to(step, { autoAlpha: 0, y: -50, duration: 0.08, ease: "power1.in" }, at + 0.75);
            tl.to(still, { autoAlpha: 0, duration: 0.14 }, at + 0.86);
          }
        });
        jump.current = (i) => {
          const st = tl.scrollTrigger!;
          scrollTo({ top: st.start + ((OPEN + i + 0.4) / total) * (st.end - st.start), behavior: "smooth" });
        };
        // Sections pinned higher up must be measured first.
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      });
      revert = () => ctx.revert();
    });
    return () => {
      cancelled = true;
      revert();
      view.current = startView();
    };
  }, [count]);

  return (
    <div ref={root}>
      <div
        ref={pin}
        className="relative h-[100svh] min-h-[35rem] overflow-hidden bg-[radial-gradient(70rem_46rem_at_70%_48%,#FFFFFF_0%,#EDF2F9_55%,#DFE7F3_100%)]"
      >
        {/* The card's shadow. clip-path would cut it off, so it is drawn apart and fades as the card opens. */}
        <div
          aria-hidden="true"
          data-shadow
          className="absolute bottom-[16%] end-[2.3%] start-[44.3%] top-[14%] rounded-2xl shadow-[0_36px_90px_-36px_rgb(4_23_51/0.55)]"
        />
        <div aria-hidden="true" data-frame className="absolute inset-0 overflow-hidden bg-navy-deep [clip-path:inset(14%_2.3%_16%_44.3%_round_16px)] rtl:[clip-path:inset(14%_44.3%_16%_2.3%_round_16px)]">
          <div data-inner className="absolute inset-0">
            <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-0" : ""}`}>
              {steps.map((s, i) => (
                <div key={s.key} data-still={i} className={`absolute inset-0 ${i ? "invisible opacity-0" : ""}`}>
                  <Image src={s.image} alt="" fill sizes="100vw" className="object-cover" />
                </div>
              ))}
            </div>
            {can3D && near && (
              <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? "" : "opacity-0"}`}>
                <FootageCanvas reels={steps.map((s) => s.reel)} view={view} onReady={() => setReady(true)} />
              </div>
            )}
          </div>
          {/* Keeps the text readable once the footage fills the screen. */}
          <div
            data-veil
            className="invisible absolute inset-0 bg-[linear-gradient(90deg,rgb(4_23_51/0.92)_0%,rgb(4_23_51/0.8)_32%,rgb(4_23_51/0.2)_60%,rgb(4_23_51/0)_78%),linear-gradient(0deg,rgb(4_23_51/0.55)_0%,rgb(4_23_51/0)_28%)] opacity-0 rtl:-scale-x-100"
          />
        </div>

        {/* Before the card opens: the section's title beside it. */}
        <div data-intro className="wrap pointer-events-none absolute inset-0 flex items-center pt-[var(--header)]">
          <div className="max-w-[min(30rem,40%)]">
            <h2 className="h-section">{title}</h2>
            <p className="lead mt-5">{lead}</p>
          </div>
        </div>

        <div className="on-dark wrap relative flex h-full flex-col pb-6 pt-[calc(var(--header)+1.75rem)] text-white [@media(max-height:720px)]:pb-3 [@media(max-height:720px)]:pt-[calc(var(--header)+1rem)]">
          <div data-chrome className="invisible max-w-[min(34rem,46%)] opacity-0">
            <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-white/70" aria-hidden="true">
              {title}
            </h2>
          </div>

          <div className="relative grid flex-1 items-center">
            {steps.map((s, i) => (
              <div key={s.key} data-step={i} className="invisible max-w-[min(32rem,43%)] opacity-0 [grid-area:1/1]">
                <div className="flex items-center gap-4">
                  <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/10 ring-1 ring-white/25 backdrop-blur-sm">
                    <Icon name={s.icon} className="h-7 w-7" />
                  </span>
                  <h3 className="text-[clamp(1.7rem,0.85rem+1.8vw,2.9rem)] leading-[1.06]">{s.name}</h3>
                </div>
                <p className="mt-5 text-lg leading-relaxed text-white/80 [@media(max-height:720px)]:mt-3 [@media(max-height:720px)]:text-base">{s.line}</p>
                <div className="mt-6 grid min-h-[10.5rem] items-start [@media(max-height:720px)]:mt-3 [@media(max-height:720px)]:min-h-[8.5rem]">
                  <ul data-part="points" className="space-y-3 [grid-area:1/1] [@media(max-height:720px)]:space-y-1.5">
                    {s.points.map((p) => (
                      <li key={p} className="flex items-center gap-3 text-lg font-bold [@media(max-height:720px)]:text-base">
                        <Check aria-hidden="true" className="h-5 w-5 shrink-0 text-accent" strokeWidth={2.75} />
                        {p}
                      </li>
                    ))}
                  </ul>
                  <div data-part="closing" className="invisible opacity-0 [grid-area:1/1]">{s.closing}</div>
                </div>
                <SiteLink href={s.href} className="btn btn-primary mt-6 [@media(max-height:720px)]:mt-3 [@media(max-height:720px)]:!min-h-[2.75rem]">
                  {more}
                  <span className="sr-only">: {s.name}</span>
                  <ArrowRight aria-hidden="true" className="h-5 w-5 rtl:-scale-x-100" />
                </SiteLink>
              </div>
            ))}
          </div>

          <ul data-chrome className="invisible me-20 grid gap-5 rounded-2xl bg-white/10 px-6 pb-2 pt-4 opacity-0 ring-1 ring-white/15 backdrop-blur-md [@media(max-height:720px)]:pb-0 [@media(max-height:720px)]:pt-3" style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}>
            {steps.map((s, i) => (
              <li key={s.key}>
                <button
                  type="button"
                  aria-current={active === i ? "step" : undefined}
                  onClick={() => jump.current(i)}
                  className={`w-full text-start font-bold transition-colors hover:text-white ${active === i ? "text-white" : "text-white/60"}`}
                >
                  <span data-bar className="block h-1 overflow-hidden rounded-full bg-white/20 [--p:0]">
                    <span className="block h-full w-full origin-left bg-accent [transform:scaleX(var(--p))] rtl:origin-right" />
                  </span>
                  <span className="block truncate py-2.5 text-[0.95rem]">{s.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
