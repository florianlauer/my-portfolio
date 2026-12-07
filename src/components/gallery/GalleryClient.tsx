import { useState } from "react";
import type { GalleryItem, GalleryItemId } from "@/types/gallery";
import { GalleryGrid } from "./GalleryGrid";
import { Lightbox } from "./Lightbox";

type GalleryClientProps = {
  items: GalleryItem[];
};

export function GalleryClient({ items }: GalleryClientProps): React.JSX.Element {
  // The open photo is kept by id, so it stays right when the list around it changes.
  const [openId, setOpenId] = useState<GalleryItemId | null>(null);
  const openIndex = items.findIndex((item) => item.id === openId);

  const step = (delta: number): void => {
    setOpenId((id) => {
      const index = items.findIndex((item) => item.id === id);
      if (index === -1) return null;
      return items[(index + delta + items.length) % items.length].id;
    });
  };

  return (
    <>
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
