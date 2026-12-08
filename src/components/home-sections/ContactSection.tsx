import { useTranslations } from "use-intl";
import type { SocialLink } from "@/types/socialLinks";

export const ContactSection = ({
  socialLinks,
  contactEmail,
}: {
  socialLinks: SocialLink[];
  contactEmail: string;
}): React.JSX.Element => {
  const t = useTranslations("contact");
  const tA11y = useTranslations("a11y");

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="flex scroll-mt-24 flex-wrap items-end justify-between gap-6 border-t border-border pt-[clamp(56px,7vw,96px)] pb-10"
    >
      <h2 id="contact-title" className="sr-only">
        {t("title")}
      </h2>
      <a
        href={`mailto:${contactEmail}`}
        aria-label={`${t("sendEmailAria")} ${contactEmail}`}
        className="inline-flex min-h-11 items-center py-2 text-[clamp(1.5rem,3.6vw,3rem)] leading-[1.15] font-medium tracking-[-0.03em] wrap-anywhere underline decoration-subtle decoration-1 underline-offset-[0.22em] transition-colors pointer-hover:decoration-primary"
      >
        {contactEmail}
      </a>
      <ul
        aria-label={t("socialNetworksLabel")}
        className="flex flex-wrap gap-x-6 text-muted-foreground"
      >
        {socialLinks.map((link) => (
          <li key={link.id}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${link.label} ${tA11y("openInNewTab")}`}
              className="inline-flex min-h-11 min-w-11 items-center justify-center whitespace-nowrap underline decoration-transparent underline-offset-[0.22em] transition-colors pointer-hover:text-foreground pointer-hover:decoration-subtle"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
};
