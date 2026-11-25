// Language helpers that are safe to import from client components (no server-only imports).

export type Lang = "en" | "so";

/** Picks the English or Somali text for hard-coded page copy. */
export function pick(lang: Lang, en: string, so: string): string {
  return lang === "so" ? so : en;
}
