import { siteConfig } from "@/data/site-config";

/**
 * Brand marks for the social accounts (Lucide dropped brand icons, so these are simple inline SVGs that
 * follow currentColor), plus the list of the accounts that are set in siteConfig, WhatsApp first.
 */
type IconProps = { className?: string };

export function WhatsAppIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" className={className}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm0 18.15h-.01a8.23 8.23 0 0 1-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.22 8.22 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24a8.2 8.2 0 0 1 5.83 2.42 8.18 8.18 0 0 1 2.41 5.83c0 4.55-3.7 8.24-8.23 8.24Zm4.52-6.17c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.16.24-.64.8-.78.97-.14.17-.29.18-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.12-.15.16-.25.25-.41.08-.17.04-.31-.02-.43-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.42h-.48a.92.92 0 0 0-.66.31c-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.15-1.18-.06-.1-.23-.16-.48-.29Z" />
    </svg>
  );
}

export function InstagramIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" aria-hidden="true" focusable="false" className={className}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function TikTokIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" className={className}>
      <path d="M16.6 2h-3.3v13.4a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9.2a6.3 6.3 0 1 0 5.3 6.2V8.6a8 8 0 0 0 4.7 1.5V6.8a4.7 4.7 0 0 1-4.7-4.8Z" />
    </svg>
  );
}

export function LinkedInIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false" className={className}>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11.25H3V9.75Zm6.5 0h3.83v1.54h.05c.53-1 1.84-2.06 3.79-2.06 4.05 0 4.8 2.67 4.8 6.13V21h-4v-5.03c0-1.2-.02-2.74-1.67-2.74-1.67 0-1.93 1.3-1.93 2.65V21h-4V9.75Z" />
    </svg>
  );
}

export type SocialLink = { key: string; label: string; href: string; Icon: (p: IconProps) => React.JSX.Element };

export function whatsappHref(number: string) {
  return `https://wa.me/${number.replace(/\D/g, "")}`;
}

/** The accounts that are filled in, in the order they show: WhatsApp, Instagram, TikTok, LinkedIn. */
export function socialLinks(): SocialLink[] {
  const { contact, social } = siteConfig;
  const links: (SocialLink | null)[] = [
    contact.whatsapp ? { key: "whatsapp", label: "واتساب", href: whatsappHref(contact.whatsapp), Icon: WhatsAppIcon } : null,
    social.instagram ? { key: "instagram", label: "إنستجرام", href: social.instagram, Icon: InstagramIcon } : null,
    social.tiktok ? { key: "tiktok", label: "تيك توك", href: social.tiktok, Icon: TikTokIcon } : null,
    social.linkedin ? { key: "linkedin", label: "لينكدإن", href: social.linkedin, Icon: LinkedInIcon } : null,
  ];
  return links.filter((l): l is SocialLink => l !== null);
}

/** A row of round icon links to every account. */
export function SocialRow({ className = "" }: { className?: string }) {
  const links = socialLinks();
  if (!links.length) return null;
  return (
    <ul className={`flex flex-wrap gap-2.5 ${className}`} aria-label="تابعنا وكلّمنا">
      {links.map(({ key, label, href, Icon }) => (
        <li key={key}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
            className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/[0.05] text-text transition-colors hover:border-ice/60 hover:bg-electric/25 hover:text-ice"
          >
            <Icon />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** The floating WhatsApp button, bottom-left on every page. */
export function WhatsAppFloat() {
  const number = siteConfig.contact.whatsapp;
  if (!number) return null;
  return (
    <a
      href={whatsappHref(number)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="كلّمنا على واتساب"
      title="كلّمنا على واتساب"
      className="fixed bottom-5 left-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-8px_rgb(37_211_102/0.7)] transition-transform hover:scale-105 focus-visible:scale-105"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
