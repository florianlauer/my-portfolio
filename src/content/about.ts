import { galleryItems } from "@/content/gallery";
import type { GalleryItemId, GalleryItemStructure } from "@/types/gallery";
import type { AboutSectionId } from "@/types/passions";

export const aboutPortrait = { src: "/hero-1.jpeg", width: 563, height: 563 } as const;

const photoIdsBySection: Partial<Record<AboutSectionId, readonly GalleryItemId[]>> = {
  sport: ["img-8695", "img-8983"],
  voyage: ["img-9462", "img-9557"],
};

export function aboutPhotos(section: AboutSectionId): GalleryItemStructure[] {
  const ids = photoIdsBySection[section] ?? [];
  return galleryItems.filter((item) => ids.includes(item.id));
}
