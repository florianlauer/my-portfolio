import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { createTranslator, useTranslations } from "use-intl";
import { underlinedLinkClass } from "@/components/home-sections/underlinedLinkClass";
import { Image } from "@/components/image/Image";
import { PageHeader } from "@/components/page-shell/PageHeader";
import { PageShell } from "@/components/page-shell/PageShell";
import { aboutPhotos, aboutPortrait } from "@/content/about";
import { Link } from "@/i18n/navigation";
import { pageHead } from "@/i18n/metadata";
import { cn } from "@/lib/utils";
import { aboutSectionIds } from "@/types/passions";

export const Route = createFileRoute("/$locale/a-propos")({
  head: ({ match }) => {
    const { locale, messages } = match.context;
    const t = createTranslator({ locale, messages });
    return pageHead({
      locale,
      sourcePath: "/a-propos",
      title: t("metadata.aboutPageTitle"),
      description: t("about.pageSubtitle"),
    });
  },
  component: AProposPage,
});

function AProposPage(): React.JSX.Element {
  const t = useTranslations("about");
  const tGallery = useTranslations("gallery");

  return (
    <PageShell>
      <div>
        <div className="mb-[clamp(40px,6vw,80px)] grid items-end gap-8 split:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <PageHeader title={t("pageTitle")} subtitle={t("pageSubtitle")} />
          <Image
            src={aboutPortrait.src}
            alt={t("portraitAlt")}
            width={aboutPortrait.width}
            height={aboutPortrait.height}
            sizes="18rem"
            priority
            className="w-full max-w-72 rounded-lg split:justify-self-end"
          />
        </div>

        {aboutSectionIds.map((id) => {
          const photos = aboutPhotos(id);
          return (
            <section
              key={id}
              aria-labelledby={`a-propos-${id}`}
              className="grid gap-4 border-t border-border py-[clamp(32px,4vw,56px)] split:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] split:gap-[clamp(28px,4.5vw,72px)]"
            >
              <h2
                id={`a-propos-${id}`}
                className="text-[clamp(1.5rem,2.4vw,2rem)] leading-[1.08] font-medium tracking-[-0.025em] text-balance"
              >
                {t(`sections.${id}.title`)}
              </h2>
              <div>
                <p className="max-w-[62ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
                  {t(`sections.${id}.content`)}
                </p>
                {photos.length > 0 && (
                  <div className="mt-7 grid grid-cols-2 gap-2.5">
                    {photos.map((photo) => (
                      <figure key={photo.id}>
                        <Image
                          src={photo.src}
                          alt={tGallery(`captions.${photo.id}`)}
                          width={photo.width}
                          height={photo.height}
                          sizes="(min-width: 80rem) 350px, (min-width: 54rem) 28vw, 45vw"
                          className="aspect-3/4 w-full rounded-lg object-cover"
                        />
                        <figcaption
                          aria-hidden
                          className="mt-2 font-mono text-[0.8125rem] text-subtle"
                        >
                          {tGallery(`captions.${photo.id}`)}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                )}
                {id === "voyage" && (
                  <Link href="/galerie" className={cn(underlinedLinkClass, "mt-4")}>
                    {t("viewMorePhotosLink")}
                    <ArrowRight aria-hidden className="size-[0.8em]" strokeWidth={1.5} />
                  </Link>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </PageShell>
  );
}
