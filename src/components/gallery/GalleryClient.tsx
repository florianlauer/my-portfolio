import { useState } from "react";
import { useTranslations } from "use-intl";
import type { GalleryItem, GalleryItemId } from "@/types/gallery";
import type { CountryCode } from "@/types/travel";
import { CountryFilter } from "./CountryFilter";
import { GalleryGrid } from "./GalleryGrid";
import { Lightbox } from "./Lightbox";

type GalleryClientProps = {
  items: GalleryItem[];
  country: CountryCode | undefined;
};

export function GalleryClient({ items: allItems, country }: GalleryClientProps): React.JSX.Element {
  const t = useTranslations("gallery.filter");
  const tTravel = useTranslations("travel");
  const items = country ? allItems.filter((item) => item.country === country) : allItems;
  const [openId, setOpenId] = useState<GalleryItemId | null>(null);
  const openIndex = items.findIndex((item) => item.id === openId);
  if (openId !== null && openIndex === -1) setOpenId(null);

  const step = (delta: number): void => {
    setOpenId((id) => {
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) return null;
      return items[(index + delta + items.length) % items.length].id;
    });
  };

  return (
    <>
      <CountryFilter active={country} total={allItems.length} />
      <p role="status" className="mt-5 mb-6 font-mono text-[0.8125rem] text-subtle">
        {t("result", { count: items.length })}
        {country && ` · ${tTravel(`countries.${country}`)}`}
      </p>
      <GalleryGrid items={items} onOpen={setOpenId} />
      {openIndex !== -1 && (
        <Lightbox
          items={items}
          currentIndex={openIndex}
          onClose={() => setOpenId(null)}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
        />
      )}
    </>
  );
}
