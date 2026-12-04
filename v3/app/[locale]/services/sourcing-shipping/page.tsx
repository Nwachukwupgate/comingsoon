import { getTranslations } from "next-intl/server";
import SourcingForm from "@/components/forms/SourcingForm";
import CTABand from "@/components/sections/CTABand";
import FeatureGrid, { type Feature } from "@/components/sections/FeatureGrid";
import FormSection from "@/components/sections/FormSection";
import PageHero from "@/components/sections/PageHero";
import ProcessTimeline, { type Step } from "@/components/sections/ProcessTimeline";
import ScrollStory from "@/components/sections/ScrollStory";
import TestimonialCard from "@/components/sections/TestimonialCard";
import SectionHead from "@/components/ui/SectionHead";
import { testimonials } from "@/content/testimonials";
import { footage } from "@/lib/footage";
import { metadataFor, pageLocale, type PageProps } from "@/lib/page";

export const generateMetadata = metadataFor("sourcing");

export default async function SourcingShippingPage({ params }: PageProps) {
  await pageLocale(params);
  const t = await getTranslations("sourcing");
  const testimonial = testimonials.find((x) => x.service === "sourcing");
  return (
    <>
      <PageHero title={t("title")} lead={t("lead")} image="/v3-static/images/service-sourcing.webp" alt={t("imageAlt")}>
        <a href="#enquiry" className="btn btn-primary">{t("form.title")}</a>
      </PageHero>
      <section className="section bg-white">
        <div className="wrap">
          <SectionHead title={t("what.title")} />
          <div className="mt-12">
            <FeatureGrid items={t.raw("what.items") as Feature[]} cols={3} />
          </div>
        </div>
      </section>
      <ScrollStory
        reel={footage("ship", "/v3-static/images/service-sourcing.webp", [0.62, 0.66], 1.05)}
        title={t("story.title")}
        lead={t("story.lead")}
        points={t.raw("story.points") as string[]}
        imageAlt={t("story.imageAlt")}
        closing={
          testimonial ? (
            <TestimonialCard item={testimonial} />
          ) : (
            <p className="border-t border-white/20 pt-6 text-xl font-bold">{t("story.closing")}</p>
          )
        }
      />
      <ProcessTimeline
        title={t("process.title")}
        lead={t("process.lead")}
        steps={t.raw("process.steps") as Step[]}
        layout="row"
        className="bg-mist-blue"
      />
      <FormSection title={t("form.title")} body={t("form.body")} page="sourcing" className="bg-mist">
        <SourcingForm />
      </FormSection>
      <CTABand title={t("cta.title")} body={t("cta.body")} page="sourcing" service="sourcing" />
    </>
  );
}
