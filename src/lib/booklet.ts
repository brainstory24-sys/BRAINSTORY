import type { Lang } from "@/lib/i18n-shared";

/** Programme Activity Booklet 2026. The pages are JPG scans in public/booklet (p01.jpg to p28.jpg). */
export const BOOKLET_PAGE_COUNT = 28;

export const BOOKLET_PAGES = Array.from(
  { length: BOOKLET_PAGE_COUNT },
  (_, index) => `/booklet/p${String(index + 1).padStart(2, "0")}.jpg`,
);

type Section = {
  /** Zero-based page index where the section starts (0 is the cover). */
  page: number;
  en: string;
  so: string;
};

/** Matches the table of contents printed in the booklet. */
const SECTIONS: Section[] = [
  { page: 0, en: "Cover", so: "Daboolka" },
  { page: 1, en: "Table of content", so: "Tusmada" },
  { page: 2, en: "Message from the Executive Director", so: "Fariinta Agaasimaha Fulinta" },
  { page: 3, en: "Brain Story at a glance", so: "Brain Story oo kooban" },
  { page: 4, en: "Mission, vision and values", so: "Hadafka, aragtida iyo qiyamka" },
  { page: 5, en: "What we do and where we work", so: "Waxa aan qabanno iyo meelaha aan ka shaqayno" },
  { page: 6, en: "About the programme", so: "Barnaamijka oo kooban" },
  { page: 7, en: "1. Activity reports", so: "1. Warbixinnada hawlaha" },
  { page: 8, en: "1.1 Community dialogue, Mogadishu", so: "1.1 Wada-hadalka bulshada, Muqdisho" },
  { page: 10, en: "1.2 Breaking the Cycle, Jowhar", so: "1.2 Breaking the Cycle, Jowhar" },
  { page: 12, en: "1.3 Protection training, Mogadishu", so: "1.3 Tababarka ilaalinta, Muqdisho" },
  { page: 14, en: "1.4 Breaking the Cycle, Galkayo", so: "1.4 Breaking the Cycle, Gaalkacyo" },
  { page: 16, en: "1.5 Protection to Resilience forum", so: "1.5 Shirka Protection to Resilience" },
  { page: 18, en: "1.6 Breaking the Cycle, Dhusamareb", so: "1.6 Breaking the Cycle, Dhuusamareeb" },
  { page: 20, en: "1.7 Breaking the Cycle, Adado", so: "1.7 Breaking the Cycle, Cadaado" },
  { page: 22, en: "1.8 Breaking the Cycle, Barawe", so: "1.8 Breaking the Cycle, Baraawe" },
  { page: 24, en: "2. Findings and recommendations", so: "2. Natiijooyinka iyo talooyinka" },
  { page: 25, en: "2.1 What changed and patterns", so: "2.1 Waxa isbeddelay iyo qaababka" },
  { page: 26, en: "2.2 Recommendations for policy makers", so: "2.2 Talooyin loogu talagalay siyaasad-dejiyeyaasha" },
  { page: 27, en: "Acknowledgements and contact", so: "Mahadnaq iyo xiriir" },
];

export function bookletSections(lang: Lang) {
  return SECTIONS.map((section) => ({ page: section.page, label: lang === "so" ? section.so : section.en }));
}
