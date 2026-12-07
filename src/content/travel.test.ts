import { expect, it } from "vite-plus/test";
import fr from "@/messages/fr.json";
import { galleryItems } from "./gallery";
import { countriesWithPhotos, visitedCountries } from "./travel";

it("lists each translated country exactly once, France first", () => {
  const codes = visitedCountries.map((country) => country.code);
  expect(codes[0]).toBe("FR");
  expect(new Set(codes).size).toBe(codes.length);
  expect([...codes].sort()).toEqual(Object.keys(fr.travel.countries).sort());
});

it("tags each gallery photo with the country named in its French caption", () => {
  for (const item of galleryItems) {
    expect(fr.gallery.captions[item.id]).toMatch(
      new RegExp(`${fr.travel.countries[item.country]}$`),
    );
  }
});

it("derives the countries with photos from the gallery", () => {
  expect([...countriesWithPhotos].sort()).toEqual(["BR", "BZ", "CO", "FI", "FR", "GT", "US"]);
});
