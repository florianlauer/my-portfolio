import { ArrowRight } from "lucide-react";
import { useTranslations } from "use-intl";
import { Image } from "@/components/image/Image";
import { TravelGlobe } from "@/components/travel-globe/TravelGlobe";
import { galleryItems, galleryPreview } from "@/content/gallery";
import { countVisitedIn, countriesWithPhotos, visitedCountries } from "@/content/travel";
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
  const countryNames = visitedCountries.map(({ code }) => tTravel(`countries.${code}`));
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

      <div className="mt-[clamp(56px,7vw,96px)] grid items-center gap-[clamp(28px,4.5vw,72px)] border-t border-border pt-10 split:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] split:pt-[clamp(40px,5vw,64px)]">
        <figure className="order-2 w-full max-w-110 justify-self-center split:order-none">
          <TravelGlobe
            alt={t("globe.alt", {
              count: visitedCountries.length,
              countries: countryNames.join(", "),
            })}
          />
        </figure>
        <div>
          <h3 className="text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.04] font-medium tracking-[-0.03em] text-balance">
            {t("globe.title", { count: visitedCountries.length })}
          </h3>
          <p className="mt-4 max-w-[46ch] text-muted-foreground">{t("globe.text")}</p>
          <ul
            aria-label={t("globe.listLabel")}
            className="mt-5 flex flex-wrap gap-x-3 font-mono text-[0.8125rem] text-subtle"
          >
            {visitedCountries.map(({ code }, index) => (
              <li key={code} className="flex items-center gap-3">
                {countriesWithPhotos.has(code) ? (
                  <Link
                    href="/galerie"
                    search={{ pays: code }}
                    aria-label={t("globe.countryPhotos", { country: countryNames[index] })}
                    className="inline-flex min-h-11 items-center text-foreground underline decoration-subtle underline-offset-[0.22em] transition-colors pointer-hover:decoration-primary"
                  >
                    {countryNames[index]}
                  </Link>
                ) : (
                  <span className="inline-flex min-h-11 items-center">{countryNames[index]}</span>
                )}
                {index < visitedCountries.length - 1 && <span aria-hidden>·</span>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
