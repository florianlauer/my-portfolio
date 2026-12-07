export type HeroImage = {
  src: string;
};

export type SiteIdentity = {
  ownerName: string;
  heroImage: HeroImage;
  /** Email de contact (lien mailto:) ; optionnel. */
  contactEmail?: string;
};
