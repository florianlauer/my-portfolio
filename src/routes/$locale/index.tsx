import { createFileRoute } from "@tanstack/react-router";
import { createTranslator } from "use-intl";
import { PageShell } from "@/components/page-shell/PageShell";
import { ScrollReveal } from "@/components/scroll-reveal/ScrollReveal";
import { StackSection } from "@/components/home-sections/StackSection";
import { ContactSection } from "@/components/home-sections/ContactSection";
import { HeroSection } from "@/components/home-sections/HeroSection";
import { JourneySection } from "@/components/home-sections/JourneySection";
import { PassionsSection } from "@/components/home-sections/PassionsSection";
import { ProjectsSection } from "@/components/home-sections/ProjectsSection";
import { heroStack, siteIdentity } from "@/content/site";
import { primaryContactLink, socialLinks } from "@/content/socialLinks";
import { pageHead } from "@/i18n/metadata";

export const Route = createFileRoute("/$locale/")({
  head: ({ match }) => {
    const { locale, messages } = match.context;
    const t = createTranslator({ locale, messages, namespace: "metadata" });
    return pageHead({
      locale,
      sourcePath: "/",
      title: t("siteTitle"),
      description: t("siteDescription"),
      titleTemplate: false,
    });
  },
  component: HomePage,
});

function HomePage(): React.JSX.Element {
  return (
    <PageShell containerClassName="max-w-310">
      <ScrollReveal immediate>
        <HeroSection heroStack={heroStack} primaryContactLink={primaryContactLink} />
      </ScrollReveal>

      <ProjectsSection />

      <ScrollReveal>
        <JourneySection />
      </ScrollReveal>
      <ScrollReveal>
        <StackSection />
      </ScrollReveal>

      <ScrollReveal>
        <PassionsSection />
      </ScrollReveal>

      <ScrollReveal>
        <ContactSection
          primaryContactLink={primaryContactLink}
          socialLinks={socialLinks}
          contactEmail={siteIdentity.contactEmail}
        />
      </ScrollReveal>
    </PageShell>
  );
}
