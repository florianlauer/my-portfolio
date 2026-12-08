import { createFileRoute } from "@tanstack/react-router";
import { createTranslator, useTranslations } from "use-intl";
import { PageHeader } from "@/components/page-shell/PageHeader";
import { PageShell } from "@/components/page-shell/PageShell";
import { stackGraph } from "@/content/stack-graph";
import { pageHead } from "@/i18n/metadata";
import { StackGraph } from "@/components/stack-graph/StackGraph";

// Route-level code splitting keeps the heavy d3/simple-icons bundle out of other pages.
export const Route = createFileRoute("/$locale/stack")({
  head: ({ match }) => {
    const { locale, messages } = match.context;
    const t = createTranslator({ locale, messages, namespace: "metadata" });
    return pageHead({
      locale,
      sourcePath: "/stack",
      title: t("stackPageTitle"),
      description: t("stackPageDescription"),
    });
  },
  component: StackPage,
});

function StackPage(): React.JSX.Element {
  const t = useTranslations("stack");

  return (
    <PageShell>
      <div>
        <PageHeader title={t("pageTitle")} className="mb-10" />
        <StackGraph data={stackGraph} />
      </div>
    </PageShell>
  );
}
