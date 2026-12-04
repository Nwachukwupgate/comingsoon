import { getTranslations } from "@v3/i18n/text";
import EnquiryForm from "@v3/components/forms/EnquiryForm";
import CTABand from "@v3/components/sections/CTABand";
import FeatureGrid, { type Feature } from "@v3/components/sections/FeatureGrid";
import FormSection from "@v3/components/sections/FormSection";
import PageHero from "@v3/components/sections/PageHero";
import ProcessTimeline, { type Step } from "@v3/components/sections/ProcessTimeline";
import SectionHead from "@v3/components/ui/SectionHead";
import { metadataFor, pageLocale, type PageProps } from "@v3/lib/page";

export const generateMetadata = metadataFor("procurement");

export default async function ProcurementPage({ params }: PageProps) {
  await pageLocale(params);
  const t = await getTranslations("procurement");
  const c = await getTranslations("common");
  return (
    <>
      <PageHero title={t("title")} lead={t("lead")} image="/v3-static/images/service-procurement.webp" alt={t("imageAlt")}>
        <a href="#enquiry" className="btn btn-primary">{c("makeEnquiry")}</a>
      </PageHero>
      <section className="section bg-white">
        <div className="wrap">
          <SectionHead title={t("what.title")} lead={t("what.lead")} />
          <div className="mt-12">
            <FeatureGrid items={t.raw("what.items") as Feature[]} cols={3} />
          </div>
        </div>
      </section>
      <ProcessTimeline
        title={t("process.title")}
        lead={t("process.lead")}
        steps={t.raw("process.steps") as Step[]}
        layout="row"
        className="bg-mist-blue"
      />
      <section className="section bg-white">
        <div className="wrap">
          <SectionHead title={t("why.title")} lead={t("why.lead")} />
          <div className="mt-12">
            <FeatureGrid items={t.raw("why.items") as Feature[]} cols={3} />
          </div>
        </div>
      </section>
      <FormSection title={t("form.title")} body={t("form.body")} page="procurement" className="bg-mist-blue">
        <EnquiryForm service="procurement" />
      </FormSection>
      <CTABand title={t("cta.title")} body={t("cta.body")} page="procurement" service="procurement" />
    </>
  );
}
