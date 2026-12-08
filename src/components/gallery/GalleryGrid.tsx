import { useTranslations } from "use-intl";
import { Image } from "@/components/image/Image";
import type { GalleryItem, GalleryItemId } from "@/types/gallery";
import { foldPlacement } from "./foldPlacement";

type GalleryGridProps = {
  items: GalleryItem[];
  onOpen: (id: GalleryItemId) => void;
};

export function GalleryGrid({ items, onOpen }: GalleryGridProps): React.JSX.Element {
  const t = useTranslations("gallery");
  const { columnTops, eager } = foldPlacement(items);

  return (
    <ul aria-label={t("gridLabel")} className="columns-2 gap-2.5 sm:columns-3 lg:columns-4">
      {items.map((item, index) => (
        <li key={item.id} className="mb-2.5 break-inside-avoid">
          <button
            type="button"
            onClick={() => onOpen(item.id)}
            aria-label={t("viewLargerLabel", { caption: item.caption })}
            className="group block w-full cursor-zoom-in overflow-hidden rounded-lg bg-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Image
              src={item.src}
              alt={item.alt}
              width={item.width}
              height={item.height}
              sizes="(min-width: 80rem) 304px, (min-width: 64rem) 25vw, (min-width: 40rem) 33vw, 50vw"
              priority={columnTops.has(index)}
              loading={eager.has(index) ? "eager" : "lazy"}
              className="h-auto w-full transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
            />
          </button>
        </li>
      ))}
    </ul>
  );
}
