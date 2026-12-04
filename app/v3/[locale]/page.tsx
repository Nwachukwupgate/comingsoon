import { getTranslations } from "@v3/i18n/text";
import CTABand from "@v3/components/sections/CTABand";
import Hero from "@v3/components/sections/Hero";
import ServiceCards from "@v3/components/sections/ServiceCards";
import StatsCounter from "@v3/components/sections/StatsCounter";
import TestimonialCard from "@v3/components/sections/TestimonialCard";
import Testimonials from "@v3/components/sections/Testimonials";
import Themes from "@v3/components/sections/Themes";
import TrustStrip from "@v3/components/sections/TrustStrip";
import WhoWeServe from "@v3/components/sections/WhoWeServe";
import SiteLink from "@v3/components/ui/SiteLink";
import { testimonials } from "@v3/content/testimonials";
import { footage } from "@v3/lib/footage";
import { metadataFor, pageLocale, type PageProps } from "@v3/lib/page";

export const generateMetadata = metadataFor("home");

export default async function HomePage({ params }: PageProps) {
  await pageLocale(params);
  const t = await getTranslations("home");
  const c = await getTranslations("common");
  const featured = testimonials.find((x) => !x.service);
  return (
    <>
      <Hero
        title={t("hero.title")}
        lead={t("hero.lead")}
        secondTitle={t("hero.secondTitle")}
        secondLead={t("hero.secondLead")}
        imageAlt={t("hero.imageAlt")}
        reel={footage("dubai", "/v3-static/images/hero-skyline.webp", [0.75, 0.5])}
        closing={featured && <TestimonialCard item={featured} />}
        actions={
          <>
            <a href="#services" className="btn btn-primary">{c("exploreServices")}</a>
            <SiteLink href="/contact" className="btn btn-dark">{c("talkToUs")}</SiteLink>
          </>
        }
      />
      <section className="section bg-white">
        <div className="wrap grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div data-reveal>
            <h2 className="h-section">{t("about.title")}</h2>
            <p className="lead mt-6">{t("about.body")}</p>
            <SiteLink href="/about" className="text-link mt-8">{t("about.link")}</SiteLink>
          </div>
          <Themes />
        </div>
      </section>
      <ServiceCards />
      <TrustStrip />
      <StatsCounter />
      <WhoWeServe />
      <Testimonials />
      <CTABand title={t("cta.title")} body={t("cta.body")} page="home" />
    </>
  );
}
