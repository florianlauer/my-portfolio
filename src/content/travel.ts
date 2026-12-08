import type { CountryCode, TravelRegion, VisitedCountry } from "@/types/travel";
import { galleryItems } from "@/content/gallery";
import type { GallerySearch } from "@/types/gallery";

export type { CountryCode, TravelRegion, VisitedCountry } from "@/types/travel";

export const visitedCountries: readonly VisitedCountry[] = [
  { code: "FR", region: "europe", location: [46.6, 2.4] },
  { code: "GB", region: "europe", location: [54.0, -2.0] },
  { code: "DE", region: "europe", location: [51.2, 10.4] },
  { code: "AT", region: "europe", location: [47.6, 14.1] },
  { code: "BE", region: "europe", location: [50.6, 4.6] },
  { code: "NL", region: "europe", location: [52.2, 5.3] },
  { code: "ES", region: "europe", location: [40.2, -3.7] },
  { code: "IT", region: "europe", location: [42.8, 12.6] },
  { code: "SE", region: "europe", location: [62.0, 15.0] },
  { code: "MT", region: "europe", location: [35.9, 14.4] },
  { code: "CZ", region: "europe", location: [49.8, 15.5] },
  { code: "HU", region: "europe", location: [47.2, 19.4] },
  { code: "HR", region: "europe", location: [45.1, 15.2] },
  { code: "FI", region: "europe", location: [64.5, 26.0] },
  { code: "AL", region: "europe", location: [41.1, 20.0] },
  { code: "US", region: "americas", location: [39.8, -98.6] },
  { code: "GT", region: "americas", location: [15.7, -90.2] },
  { code: "BZ", region: "americas", location: [17.2, -88.7] },
  { code: "BR", region: "americas", location: [-10.8, -52.9] },
  { code: "CO", region: "americas", location: [4.6, -74.1] },
  { code: "IN", region: "asia", location: [22.0, 79.0] },
  { code: "MY", region: "asia", location: [4.2, 102.0] },
  { code: "VN", region: "asia", location: [16.0, 107.8] },
  { code: "KH", region: "asia", location: [12.6, 104.9] },
];

export function countVisitedIn(region: TravelRegion): number {
  return visitedCountries.filter((country) => country.region === region).length;
}

export const galleryCountries: readonly { code: CountryCode; count: number }[] =
  visitedCountries.flatMap(({ code }) => {
    const count = galleryItems.filter((item) => item.country === code).length;
    return count > 0 ? [{ code, count }] : [];
  });

export const countriesWithPhotos: ReadonlySet<CountryCode> = new Set(
  galleryCountries.map(({ code }) => code),
);

/** The router merges the raw search into the result, so a rejected value must be set to undefined. */
export function parseGallerySearch({ pays }: Record<string, unknown>): GallerySearch {
  return { pays: galleryCountries.find(({ code }) => code === pays)?.code };
}
