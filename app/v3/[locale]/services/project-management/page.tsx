import { getTranslations } from "@v3/i18n/text";
import CTABand from "@v3/components/sections/CTABand";
import Ecosystem from "@v3/components/sections/Ecosystem";
import FeatureGrid, { type Feature } from "@v3/components/sections/FeatureGrid";
import PageHero from "@v3/components/sections/PageHero";
import ProcessTimeline, { type Step } from "@v3/components/sections/ProcessTimeline";
import ThirdParty from "@v3/components/sections/ThirdParty";
import SectionHead from "@v3/components/ui/SectionHead";
import SiteLink from "@v3/components/ui/SiteLink";
import { metadataFor, pageLocale, type PageProps } from "@v3/lib/page";

export const generateMetadata = metadataFor("project");

export default async function ProjectManagementPage({ params }: PageProps) {
  await pageLocale(params);
  const t = await getTranslations("project");
  const c = await getTranslations("common");
  return (
    <>
      <PageHero title={t("title")} lead={t("lead")} image="/v3-static/images/service-project.webp" alt={t("imageAlt")}>
        <SiteLink href="/contact?service=project" className="btn btn-primary">{c("makeEnquiry")}</SiteLink>
      </PageHero>
      <section className="section bg-white">
        <div className="wrap">
          <SectionHead title={t("subTitle")} />
          <div className="mt-12">
            <FeatureGrid items={t.raw("sub") as Feature[]} cols={2} />
          </div>
        </div>
      </section>
      <Ecosystem
        title={t("ecosystem.title")}
        lead={t("ecosystem.lead")}
        centre={t("ecosystem.centre")}
        centreSub={t("ecosystem.centreSub")}
        nodes={t.raw("ecosystem.nodes") as Required<Feature>[]}
      />
      <ProcessTimeline title={t("process.title")} lead={t("process.lead")} steps={t.raw("process.steps") as Step[]} />
      <ThirdParty />
      <CTABand title={t("cta.title")} body={t("cta.body")} page="project" service="project" />
    </>
  );
}
