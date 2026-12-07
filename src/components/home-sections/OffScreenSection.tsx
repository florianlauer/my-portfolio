import { ArrowRight } from "lucide-react";
import { useTranslations } from "use-intl";
import { Image } from "@/components/image/Image";
import { galleryItems, galleryPreview } from "@/content/gallery";
import { countVisitedIn, visitedCountries } from "@/content/travel";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { passionBlockIds } from "@/types/passions";
import { underlinedLinkClass } from "./underlinedLinkClass";

const countryByPhoto = new Map(galleryItems.map((item) => [item.id, item.country]));

export const OffScreenSection = (): React.JSX.Element => {
  const t = useTranslations("offScreen");
  const tGallery = useTranslations("gallery");
  const tTravel = useTranslations("travel");

  const travelCounts = {
    total: visitedCountries.length,
    europe: countVisitedIn("europe"),
    americas: countVisitedIn("americas"),
    asia: countVisitedIn("asia"),
  };
  const previewCountries = galleryPreview.flatMap(({ id }) => {
    const country = countryByPhoto.get(id);
    return country ? [tTravel(`countries.${country}`)] : [];
  });

  return (
    <section
      id="hors-ecran"
      aria-labelledby="off-screen-title"
      className="scroll-mt-24 py-[clamp(64px,8vw,120px)]"
    >
      <div className="mb-[clamp(40px,6vw,80px)] max-w-190">
        <h2
          id="off-screen-title"
          className="text-[clamp(2.1rem,4.2vw,3.5rem)] leading-[1.04] font-medium tracking-[-0.03em] text-balance"
        >
          {t("title")}
        </h2>
        <p className="mt-4.5 max-w-[52ch] text-[1.1875rem] text-muted-foreground">{t("intro")}</p>
      </div>

      <div className="grid items-start gap-[clamp(28px,4.5vw,72px)] split:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <ul>
          {passionBlockIds.map((id) => (
            <li key={id} className="border-t border-border py-6.5 last:border-b">
              <h3 className="text-[1.375rem] leading-[1.04] font-medium tracking-[-0.02em]">
                {t(`passions.${id}.title`)}
              </h3>
              <p className="mt-2 text-muted-foreground">
                {id === "voyage"
                  ? t("passions.voyage.text", travelCounts)
                  : t(`passions.${id}.text`)}
              </p>
            </li>
          ))}
        </ul>

        <div>
          <div className="grid auto-rows-[clamp(180px,23vw,310px)] grid-cols-3 gap-2.5">
            {galleryPreview.map(({ id, src, width, height, wide }) => (
              <figure key={id} className={cn(wide && "col-span-2")}>
                <Image
                  src={src}
                  alt={tGallery(`captions.${id}`)}
                  width={width}
                  height={height}
                  sizes={wide ? "(min-width: 54rem) 32vw, 64vw" : "(min-width: 54rem) 16vw, 32vw"}
                  className="size-full rounded-lg object-cover"
                />
              </figure>
            ))}
          </div>
          <p className="mt-3.5 flex items-baseline justify-between gap-4 text-subtle">
            <span className="font-mono text-[0.8125rem]">{previewCountries.join(" · ")}</span>
            <Link href="/galerie" className={cn(underlinedLinkClass, "text-foreground")}>
              {t("galleryLink")}
              <ArrowRight aria-hidden className="size-[0.8em]" strokeWidth={1.5} />
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
};
