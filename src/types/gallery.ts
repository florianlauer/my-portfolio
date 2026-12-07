import type { Messages } from "use-intl";
import type { CountryCode } from "@/types/travel";

export type GalleryItemId = keyof Messages["gallery"]["captions"];

export type GalleryItemStructure = {
  id: GalleryItemId;
  src: string;
  width: number;
  height: number;
  country: CountryCode;
};

/** Runtime shape after locale-specific captions/alts are injected. */
export type GalleryItem = GalleryItemStructure & {
  alt: string;
  caption: string;
};

export type GalleryPreviewPhoto = {
  id: GalleryItemId;
  src: string;
  width: number;
  height: number;
  wide: boolean;
};

export type GallerySearch = {
  pays?: CountryCode;
};
