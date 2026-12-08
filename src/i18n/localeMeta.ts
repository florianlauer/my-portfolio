import type { Locale } from "./routing";

export type LocaleMeta = {
  /** ISO-style short code displayed in compact UI (FR/EN/DE). */
  code: string;
  /** Native language name (Français / English / Deutsch). */
  native: string;
  /** OpenGraph locale string. */
  og: string;
};

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  fr: { code: "FR", native: "Français", og: "fr_FR" },
  en: { code: "EN", native: "English", og: "en_US" },
  de: { code: "DE", native: "Deutsch", og: "de_DE" },
};
