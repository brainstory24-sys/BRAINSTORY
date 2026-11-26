// Client-safe description of the organization-wide settings edited in Dashboard > Organization.

import type { Field } from "@/lib/content-config";

export type SiteSection = {
  id: string;
  title: string;
  icon: string;
  description: string;
  fields: Field[];
};

/** The photos the home page slideshow starts with, until the list is edited in the dashboard. */
export const HERO_SLIDE_DEFAULTS = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `/hero/slide-${n}.jpg`);

/** The slideshow photos in order: the dashboard list, or the built-in ones when it was never saved. */
export function heroSlides(settings: Record<string, string>): string[] {
  const saved = (settings.hero_slides ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  return saved.length > 0 ? saved : HERO_SLIDE_DEFAULTS;
}

/** Photos shown on the public pages. Each one falls back to the bundled photo until an image is uploaded. */
export const SITE_IMAGE_DEFAULTS = {
  home_serve_image: "/SAWIR/3b00924a-e3ad-442d-8515-5e7693b63f7b.jpeg",
  about_image_main: "/SAWIR/WhatsApp Image 2026-02-06 at 4.40.36 PM.jpeg",
  about_image_second: "/SAWIR/3b00924a-e3ad-442d-8515-5e7693b63f7b.jpeg",
  about_image_third: "/SAWIR/WhatsApp Image 2026-01-15 at 9.10.35 AM.jpeg",
  programs_image: "/SAWIR/1.jpg.jpeg",
  projects_image: "/SAWIR/1.jpg.jpeg",
  impact_image: "/SAWIR/WhatsApp Image 2026-01-15 at 9.10.35 AM.jpeg",
  advocacy_image: "/SAWIR/WhatsApp Image 2026-02-06 at 4.40.36 PM.jpeg",
  governance_image: "/SAWIR/3b00924a-e3ad-442d-8515-5e7693b63f7b.jpeg",
  policies_image: "/SAWIR/3b00924a-e3ad-442d-8515-5e7693b63f7b.jpeg",
  donate_image: "/SAWIR/3b00924a-e3ad-442d-8515-5e7693b63f7b.jpeg",
} as const;

export type SiteImageKey = keyof typeof SITE_IMAGE_DEFAULTS;

/** Every article is published under the organization, so this is the only author name shown. */
export const BLOG_AUTHOR = "Brain Story";

export const SITE_SECTIONS: SiteSection[] = [
  {
    id: "images",
    title: "Website images",
    icon: "image",
    description:
      "Photos used across the public website. Upload one to replace the current photo; remove it to go back to the default.",
    fields: [
      {
        key: "hero_slides",
        label: "Home page slideshow",
        type: "images",
        aspect: 16 / 9,
        help: "The photos behind the main title on the home page. They change by themselves every few seconds, in this order.",
      },
      { key: "home_serve_image", label: "Home page: Who we serve", type: "image", aspect: 1 },
      { key: "about_image_main", label: "About page: large photo", type: "image", aspect: 16 / 10 },
      { key: "about_image_second", label: "About page: second photo", type: "image", aspect: 4 / 3 },
      { key: "about_image_third", label: "About page: third photo", type: "image", aspect: 4 / 3 },
      { key: "programs_image", label: "Programs page", type: "image", aspect: 4 / 3 },
      { key: "projects_image", label: "Projects page", type: "image", aspect: 4 / 3 },
      { key: "impact_image", label: "Impact page", type: "image", aspect: 4 / 3 },
      { key: "advocacy_image", label: "Advocacy page", type: "image", aspect: 4 / 3 },
      { key: "governance_image", label: "Governance page", type: "image", aspect: 4 / 3 },
      { key: "policies_image", label: "Policies page", type: "image", aspect: 4 / 3 },
      { key: "donate_image", label: "Donate page", type: "image", aspect: 16 / 10 },
    ],
  },
  {
    id: "profile",
    title: "Organizational profile",
    icon: "apartment",
    description: "The finalized description of the organization, shown on the About page.",
    fields: [
      {
        key: "profile_text",
        label: "Organizational profile",
        type: "textarea",
        bilingual: true,
        help: "Separate paragraphs with a blank line. Leave empty to keep the standard About text.",
      },
    ],
  },
  {
    id: "leadership",
    title: "Founder / Executive Director",
    icon: "person",
    description: "The approved professional biography of the founder or Executive Director.",
    fields: [
      { key: "leader_name", label: "Full name", type: "text" },
      { key: "leader_title", label: "Title", type: "text", bilingual: true, placeholder: "e.g. Founder & Executive Director" },
      { key: "leader_photo", label: "Approved photo", type: "image" },
      { key: "leader_bio", label: "Biography", type: "textarea", bilingual: true },
    ],
  },
  {
    id: "governance",
    title: "Registration & governance",
    icon: "gavel",
    description: "The organization's actual registration and governance information.",
    fields: [
      { key: "registration_body", label: "Registered with", type: "text", placeholder: "Name of the registering authority" },
      { key: "registration_number", label: "Registration number", type: "text" },
      { key: "registration_date", label: "Date of registration", type: "date" },
      {
        key: "governance_text",
        label: "Governance structure",
        type: "textarea",
        bilingual: true,
        help: "Board, management, accountability. Separate paragraphs with a blank line.",
      },
    ],
  },
  {
    id: "contact",
    title: "Contact details",
    icon: "contact_mail",
    description: "Used on the Contact page, the footer and the contact form.",
    fields: [
      { key: "contact_email", label: "Organizational email address", type: "text", placeholder: "info@yourdomain.org" },
      { key: "contact_phone", label: "Phone", type: "text", placeholder: "+252 ..." },
      { key: "contact_address", label: "Address", type: "text", bilingual: true, placeholder: "Mogadishu, Somalia" },
      {
        key: "extra_emails",
        label: "Other email accounts",
        type: "textarea",
        help: "One per line, as Label: address. Example: Partnerships: partners@yourdomain.org",
      },
    ],
  },
  {
    id: "advocacy",
    title: "Human rights & advocacy",
    icon: "balance",
    description:
      "How the organization approaches mental health rights, stigma reduction, inclusion and advocacy. A section appears on the website only when you fill it in.",
    fields: [
      { key: "advocacy_intro", label: "Introduction", type: "textarea", bilingual: true },
      { key: "advocacy_rights", label: "Mental health rights", type: "textarea", bilingual: true },
      { key: "advocacy_stigma", label: "Stigma reduction", type: "textarea", bilingual: true },
      { key: "advocacy_inclusion", label: "Inclusion", type: "textarea", bilingual: true },
      { key: "advocacy_advocacy", label: "Advocacy", type: "textarea", bilingual: true },
    ],
  },
  {
    id: "donations",
    title: "Donations",
    icon: "volunteer_activism",
    description: "Where supporters can donate. When a link is set, the Donate page sends people there.",
    fields: [
      {
        key: "donation_url",
        label: "Donation link",
        type: "url",
        placeholder: "https://...",
        help: "Your payment or donation page (PayPal, GoFundMe, bank page, etc.).",
      },
      {
        key: "donation_note",
        label: "Donation instructions",
        type: "textarea",
        bilingual: true,
        help: "Optional. For example mobile money (EVC Plus) or bank transfer details.",
      },
    ],
  },
  {
    id: "emails",
    title: "Email updates",
    icon: "mail",
    description: "What happens when an article is published and people have subscribed to updates.",
    fields: [
      {
        key: "auto_email_articles",
        label: "New articles",
        type: "select",
        options: [
          { value: "yes", label: "Email confirmed subscribers when an article is published" },
          { value: "no", label: "Do not email automatically" },
        ],
        help: "Each article is emailed once, the first time it is published. You can also send a written update from Subscribers.",
      },
    ],
  },
  {
    id: "social",
    title: "Social media",
    icon: "share",
    description: "Only the accounts you fill in appear in the website footer.",
    fields: [
      { key: "facebook_url", label: "Facebook", type: "url", placeholder: "https://facebook.com/..." },
      { key: "x_url", label: "X (Twitter)", type: "url", placeholder: "https://x.com/..." },
      { key: "instagram_url", label: "Instagram", type: "url", placeholder: "https://instagram.com/..." },
      { key: "linkedin_url", label: "LinkedIn", type: "url", placeholder: "https://linkedin.com/company/..." },
      { key: "youtube_url", label: "YouTube", type: "url", placeholder: "https://youtube.com/@..." },
      { key: "tiktok_url", label: "TikTok", type: "url", placeholder: "https://tiktok.com/@..." },
    ],
  },
];

export const SOCIAL_LINKS = [
  { key: "facebook_url", label: "Facebook" },
  { key: "x_url", label: "X" },
  { key: "instagram_url", label: "Instagram" },
  { key: "linkedin_url", label: "LinkedIn" },
  { key: "youtube_url", label: "YouTube" },
  { key: "tiktok_url", label: "TikTok" },
] as const;

/** Splits "Label: address" lines. Lines without a valid address are returned as `invalid`. */
export function parseEmailLines(text: string): {
  accounts: { label: string; email: string }[];
  invalid: string[];
} {
  const accounts: { label: string; email: string }[] = [];
  const invalid: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const match = trimmed.match(/^(?:(.*?)\s*:\s*)?(\S+@\S+\.\S+)$/);
    if (match) {
      accounts.push({ label: (match[1] ?? "").trim(), email: match[2] });
    } else {
      invalid.push(trimmed);
    }
  }
  return { accounts, invalid };
}

export type SiteSettings = Record<string, string>;

/** Every stored key, including `_so` translations. */
export function siteKeys(): string[] {
  return SITE_SECTIONS.flatMap((section) =>
    section.fields.flatMap((field) => (field.bilingual ? [field.key, `${field.key}_so`] : [field.key])),
  );
}

/** Contact values used until the dashboard ones are filled in (they were already on the site). */
export const CONTACT_FALLBACK = {
  email: "info@brainstory.so",
  phone: "+252 61 1119160",
  address: "Taleh Tower, 6th Floor, Mogadishu, Somalia",
  addressSo: "Taleh Tower, dabaqa 6aad, Muqdisho, Soomaaliya",
};
