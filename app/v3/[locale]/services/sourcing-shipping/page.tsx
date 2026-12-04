import { getTranslations } from "@v3/i18n/text";
import SourcingForm from "@v3/components/forms/SourcingForm";
import CTABand from "@v3/components/sections/CTABand";
import FeatureGrid, { type Feature } from "@v3/components/sections/FeatureGrid";
import FormSection from "@v3/components/sections/FormSection";
import PageHero from "@v3/components/sections/PageHero";
import ProcessTimeline, { type Step } from "@v3/components/sections/ProcessTimeline";
import ScrollStory from "@v3/components/sections/ScrollStory";
import TestimonialCard from "@v3/components/sections/TestimonialCard";
import SectionHead from "@v3/components/ui/SectionHead";
import { testimonials } from "@v3/content/testimonials";
import { footage } from "@v3/lib/footage";
import { metadataFor, pageLocale, type PageProps } from "@v3/lib/page";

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
