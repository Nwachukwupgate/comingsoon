import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "@v3/i18n/text";
import type { ReactNode } from "react";
import Icon from "@v3/components/ui/Icon";
import SectionHead from "@v3/components/ui/SectionHead";
import SiteLink from "@v3/components/ui/SiteLink";
import { serviceFootage, services, servicePath, type ServiceKey } from "@v3/content/services";
import { testimonials } from "@v3/content/testimonials";
import { footage } from "@v3/lib/footage";
import LoopVideo from "@v3/components/footage/LoopVideo";
import ServiceStory from "./ServiceStory";
import TestimonialCard from "./TestimonialCard";

const icons = {
  project: "hardhat",
  logistics: "truck",
  realEstate: "building",
  sourcing: "package",
  procurement: "procurement",
};

export default function ServiceCards() {
  const h = useTranslations("home.services");
  const t = useTranslations();
  const c = useTranslations("common");
  const titles = (key: string) => (t.raw(key) as { title: string }[]).map((x) => x.title);
  const fact = (key: string, index: number) => {
    const item = (t.raw(key) as { title: string; text: string }[])[index];
    return <Fact title={item.title} text={item.text} />;
  };

  // What each service shows as the visitor scrolls: highlights, then the closing.
  const content: Record<ServiceKey, { points: string[]; closing: ReactNode }> = {
    project: { points: titles("project.sub"), closing: fact("thirdParty.items", 2) },
    logistics: { points: titles("logistics.keyPoints"), closing: <Fact title={t("logistics.ownership.title")} text={t("logistics.ownership.body")} /> },
    realEstate: { points: titles("realEstate.checks.items"), closing: <Fact title={t("realEstate.checks.keysTitle")} text={t("realEstate.checks.keysText")} /> },
    sourcing: { points: titles("sourcing.what.items"), closing: fact("home.trust.items", 3) },
    procurement: { points: titles("procurement.what.items"), closing: fact("thirdParty.items", 1) },
  };

  const steps = services.map(({ key, image }) => {
    const quote = testimonials.find((x) => x.service === key);
    return {
      key,
      href: servicePath(key),
      icon: icons[key],
      name: t(`services.${key}.name`),
      line: t(`services.${key}.line`),
      points: content[key].points,
      closing: quote ? <TestimonialCard item={quote} /> : content[key].closing,
      image,
      reel: footage(serviceFootage[key] ?? key, image, framing[key]?.[0], framing[key]?.[1]),
    };
  });

  return (
    <div id="services">
      <ServiceStory title={h("title")} lead={h("lead")} more={c("learnMore")} steps={steps}>
        <section className="section bg-mist-blue">
          <div className="wrap">
            <SectionHead title={h("title")} lead={h("lead")} />
            <PhoneCards />
            <GridCards />
          </div>
        </section>
      </ServiceStory>
    </div>
  );
}

/** Where each clip's subject sits, and how far to zoom so it stays in the card. */
const framing: Partial<Record<ServiceKey, [[number, number], number]>> = {
  logistics: [[0.3, 0.6], 1.3],
  sourcing: [[0.6, 0.68], 1.05],
};

/** Looping clip for a service card, when its footage has been converted. */
const clip = (key: ServiceKey) => (serviceFootage[key] ? footage(serviceFootage[key], "").loop : undefined);

function Fact({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-xl border-s-4 border-accent bg-white p-6 text-navy">
      <p className="text-lg font-extrabold">{title}</p>
      <p className="mt-1 text-muted">{text}</p>
    </div>
  );
}

/* Phones: tall cards that slide up and stack over each other. Pure CSS, see
   .stack-card in globals.css. Two tones alternate so each card stands apart. */
function PhoneCards() {
  const t = useTranslations("services");
  const c = useTranslations("common");
  return (
    <ul className="-mx-2 mt-10 sm:hidden">
      {services.map(({ key, image }, i) => (
        <li key={key} className="stack-card" style={{ "--i": i } as React.CSSProperties}>
          <SiteLink
            href={servicePath(key)}
            className="stack-face relative flex flex-col overflow-hidden rounded-[1.75rem] bg-navy text-white"
          >
            <div className="relative min-h-0 flex-1 overflow-hidden">
              <Image
                src={image}
                alt=""
                fill
                sizes="(max-width: 639px) 100vw, 1px"
                className="stack-model object-cover object-center"
              />
              {clip(key) && <LoopVideo src={clip(key)!} poster={image} className="stack-model" />}
              <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgb(4_23_51/0.05)_35%,rgb(4_23_51/0.55)_74%,rgb(4_23_51/0.96)_100%)]" />
              <span
                aria-hidden="true"
                className="absolute start-5 top-5 z-10 grid h-14 w-14 place-items-center rounded-2xl bg-white/12 ring-1 ring-white/30 backdrop-blur-sm"
              >
                <Icon name={icons[key]} className="h-7 w-7" />
              </span>
              <span aria-hidden="true" className="absolute end-5 top-7 h-px w-16 bg-accent" />
            </div>
            <div className="relative -mt-16 flex flex-col px-6 pb-6 pt-4">
              <h3 className="text-[clamp(1.75rem,8.2vw,2.15rem)] leading-[1.06]">{t(`${key}.name`)}</h3>
              <p className="mt-3 text-[1.0625rem] leading-relaxed text-white/80">{t(`${key}.line`)}</p>
              <span className="mt-5 flex min-h-[3.5rem] items-center justify-between rounded-2xl bg-white ps-5 pe-2 text-lg font-bold text-navy">
                {c("learnMore")}
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent text-navy-deep">
                  <ArrowRight aria-hidden="true" className="h-5 w-5 rtl:-scale-x-100" />
                </span>
              </span>
            </div>
          </SiteLink>
        </li>
      ))}
    </ul>
  );
}

function GridCards() {
  const t = useTranslations("services");
  const c = useTranslations("common");
  const odd = services.length % 2 === 1;
  return (
    <ul className="mt-14 hidden gap-6 sm:grid sm:grid-cols-2">
      {services.map(({ key, image }, i) => {
        const wide = odd && i === services.length - 1;
        return (
          <li key={key} data-reveal={i % 2} className={wide ? "sm:col-span-2" : undefined}>
            <SiteLink
              href={servicePath(key)}
              className={`group flex h-full overflow-hidden rounded-2xl bg-white transition-shadow duration-300 hover:shadow-[0_28px_60px_-20px_rgb(4_23_51/0.35)] ${
                wide ? "flex-col sm:flex-row" : "flex-col"
              }`}
            >
              <div className={`relative overflow-hidden bg-mist ${wide ? "aspect-[16/9] sm:aspect-auto sm:w-1/2" : "aspect-[16/9]"}`}>
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes={wide ? "(min-width: 1248px) 600px, 50vw" : "(min-width: 1248px) 590px, (min-width: 640px) 48vw, 1px"}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              </div>
              <div className={`flex flex-1 flex-col p-7 sm:p-8 ${wide ? "justify-center sm:w-1/2" : ""}`}>
                <div className="flex items-center gap-3">
                  <Icon name={icons[key]} />
                  <h3 className="text-2xl">{t(`${key}.name`)}</h3>
                </div>
                <p className="mt-3 text-muted">{t(`${key}.line`)}</p>
                <span className="mt-auto flex items-center gap-2 pt-6 font-bold">
                  {c("learnMore")}
                  <ArrowRight aria-hidden="true" className="h-5 w-5 text-accent transition-transform group-hover:translate-x-1 rtl:-scale-x-100" />
                </span>
              </div>
            </SiteLink>
          </li>
        );
      })}
    </ul>
  );
}
