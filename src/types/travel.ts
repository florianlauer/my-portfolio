import type { Messages } from "use-intl";

export type CountryCode = keyof Messages["travel"]["countries"];

export type TravelRegion = "europe" | "americas" | "asia";

export type VisitedCountry = {
  code: CountryCode;
  region: TravelRegion;
  location: [latitude: number, longitude: number];
};
