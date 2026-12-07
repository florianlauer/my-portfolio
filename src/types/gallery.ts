import type { Messages } from "use-intl";
import type { CountryCode } from "@/types/travel";

export type GalleryItemStructure = {
  /** Caption key in src/messages/*.json (gallery.captions.*). */
  id: keyof Messages["gallery"]["captions"];
  src: string;
  country: CountryCode;
};

/** Runtime shape after locale-specific captions/alts are injected. */
export type GalleryItem = GalleryItemStructure & {
  alt: string;
  caption: string;
};
