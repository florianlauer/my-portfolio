import { createFileRoute, redirect } from "@tanstack/react-router";
import { createTranslator, useTranslations } from "use-intl";
import { PageHeader } from "@/components/page-shell/PageHeader";
import { PageShell } from "@/components/page-shell/PageShell";
import { galleryItems } from "@/content/gallery";
import { parseGallerySearch } from "@/content/travel";
import { pageHead } from "@/i18n/metadata";
import { GalleryClient } from "@/components/gallery/GalleryClient";
import type { GallerySearch } from "@/types/gallery";

function hasRejectedCountryFilter(rawSearch: object, search: GallerySearch): boolean {
  return "pays" in rawSearch && !search.pays;
}

export const Route = createFileRoute("/$locale/galerie")({
  validateSearch: parseGallerySearch,
  beforeLoad: ({ location, search, params }) => {
    if (hasRejectedCountryFilter(location.search, search)) {
      throw redirect({ to: "/$locale/galerie", params, search: {}, replace: true });
    }
  },
  head: ({ match }) => {
    const { locale, messages } = match.context;
    const t = createTranslator({ locale, messages, namespace: "metadata" });
    return pageHead({
      locale,
      sourcePath: "/galerie",
      title: t("galleryPageTitle"),
      description: t("galleryPageDescription"),
    });
  },
  component: GaleriePage,
});

function GaleriePage(): React.JSX.Element {
  const t = useTranslations("gallery");
  const { pays } = Route.useSearch();

  // Hydrate items with localized captions for the client component
  const localizedItems = galleryItems.map((item) => {
    const caption = t(`captions.${item.id}`);
    return { ...item, alt: caption, caption };
  });

  return (
    <PageShell>
      <div>
        <PageHeader title={t("pageTitle")} subtitle={t("pageSubtitle")} className="mb-10" />

        <GalleryClient items={localizedItems} country={pays} />
      </div>
    </PageShell>
  );
}
