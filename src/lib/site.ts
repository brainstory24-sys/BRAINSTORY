import { getDb } from "@/lib/db/mongodb";
import {
  CONTACT_FALLBACK,
  SITE_IMAGE_DEFAULTS,
  siteKeys,
  type SiteImageKey,
  type SiteSettings,
} from "@/lib/site-config";
import { localized, type Lang } from "@/lib/i18n";

const SITE_ID = "site";

const PROFILE_DEFAULTS: SiteSettings = {
  facebook_url: "https://www.facebook.com/272970752558111/",
  linkedin_url: "https://www.linkedin.com/in/brain-story-bso-a87575348/",
  profile_text: "Founded in Mogadishu in 2022, Brain Story Organization (BSO) is a Somali-led, woman-led non-profit dedicated to mental health. BSO delivers culturally grounded, trauma-informed care to communities affected by conflict, displacement and neglect.\n\nBSO addresses individual and intergenerational trauma and contributes to grassroots peacebuilding and reconciliation in Somalia. It reduces stigma, equips communities with practical skills and advocates for mental health as a fundamental human right alongside ministries and UN partners.",
  profile_text_so: "Brain Story Organization (BSO) waxaa lagu aasaasay Muqdisho sannadkii 2022. Waa urur Soomaaliyeed oo aan faa’iido doon ahayn, haweeneyna hoggaamiso, una heellan caafimaadka maskaxda. BSO waxay daryeel la jaanqaadaya dhaqanka oo tixgeliya dhaawaca nafsiga ah siisaa bulshooyinka ay saameeyeen colaadda, barakaca iyo dayaca.\n\nBSO waxay wax ka qabataa dhaawaca nafsiga ah ee qofka iyo kan jiilasha isu gudba, waxayna ka qayb qaadataa nabad-dhisidda iyo dib-u-heshiisiinta bulshada. Waxay yaraysaa ceebaynta, bulshada bartaa xirfado wax ku ool ah, waxayna wasaaradaha iyo bahwadaagta Qaramada Midoobay kala shaqaysaa u-doodista caafimaadka maskaxda oo ah xuquuq aasaasi ah.",
  leader_name: "Dr. Aisha Haji",
  leader_title: "Founder & Executive Director",
  leader_title_so: "Aasaasaha iyo Agaasimaha Fulinta",
  leader_bio: "Dr. Aisha Haji founded Brain Story Organization in Mogadishu in 2022. As a doctor in Somalia, she treated patients whose physical pain was intertwined with trauma, grief and loss. She used her own earnings to open some of the first community spaces where Somalis could speak openly about their mental health.",
  leader_bio_so: "Dr. Aisha Haji waxay Brain Story Organization ka aasaastay Muqdisho sannadkii 2022. Iyada oo dhakhtar ka ah Soomaaliya, waxay daaweysay bukaanno uu xanuunkooda jidhku la xiriiray dhaawac nafsi ah, murugo iyo khasaare. Waxay dakhligeeda ku furtay qaar ka mid ah goobihii ugu horreeyay ee Soomaalidu si furan ugaga wada hadlaan caafimaadka maskaxda.",
  governance_text: "BSO follows the Do No Harm principle and UN guidance on safe, inclusive and meaningful engagement. Its work is grounded in transparency, ethics and professional excellence.\n\nBSO assesses each activity before and after delivery, reports changes and data limitations, and uses its findings to improve subsequent activities.",
  governance_text_so: "BSO waxay raacdaa mabda’a waxyeello ha geysan iyo hagidda Qaramada Midoobay ee ka-qaybgal ammaan ah, loo dhan yahay oo macno leh. Shaqadeedu waxay ku dhisan tahay daahfurnaan, anshax iyo xirfad wanaag.\n\nBSO waxay qiimaysaa hawl kasta ka hor iyo ka dib fulinta. Waxay soo bandhigtaa isbeddellada iyo xaddidaadaha xogta, waxayna natiijooyinka u adeegsataa hagaajinta hawlaha xiga.",
  x_url: "https://x.com/brainstory24",
  instagram_url: "https://www.instagram.com/brainstory24/",
  youtube_url: "https://www.youtube.com/@brainstory24",
  tiktok_url: "https://www.tiktok.com/@brain.story4",
  advocacy_intro: "BSO works with communities, ministries and UN partners to advance mental health as a fundamental human right in Somalia.",
  advocacy_intro_so: "BSO waxay la shaqaysaa bulshooyinka, wasaaradaha iyo bahwadaagta Qaramada Midoobay si caafimaadka maskaxda loogu aqoonsado xuquuq aasaasi ah gudaha Soomaaliya.",
  advocacy_rights: "In Guri'el, Baidoa and Kismayo, BSO worked with health professionals and community leaders to challenge stigma and discrimination and advocate for dignified, inclusive mental health services.",
  advocacy_rights_so: "Guriceel, Baydhabo iyo Kismaayo, BSO waxay shaqaalaha caafimaadka iyo hoggaamiyeyaasha bulshada kala shaqaysay ka hortagga ceebaynta iyo takoorka iyo u-doodista adeegyo caafimaad maskaxeed oo sharafta dadka ilaaliya, qof kastana u furan.",
  advocacy_stigma: "On World AIDS Day 2025 in Mogadishu, BSO trained 94 health workers and stakeholders on confidentiality, non-discrimination and the rights of people living with HIV.",
  advocacy_stigma_so: "Maalinta Caalamiga ah ee AIDS-ka 2025 ee Muqdisho, BSO waxay 94 shaqaale caafimaad iyo daneeyayaal ah ku tababartay sir-ilaalinta, ka hortagga takoorka iyo xuquuqda dadka la nool HIV.",
  advocacy_inclusion: "BSO involves women, young people, persons with disabilities and people with lived experience in its work. Its World AIDS Day workshop provided sign-language interpretation.",
  advocacy_inclusion_so: "BSO waxay hawlaheeda ka qaybgelisaa haweenka, dhallinyarada, dadka naafada ah iyo dadka leh waayo-aragnimo toos ah. Aqoon-isweydaarsigii Maalinta Caalamiga ah ee AIDS-ka waxaa ka jiray turjumaadda luqadda dhegoolayaasha.",
  advocacy_advocacy: "The July 2025 national workshop drew 180+ participants and produced five recommendations on digital wellbeing. At the October 2026 World Mental Health Day Dialogue, parliamentarians pledged policy support for community-led initiatives.",
  advocacy_advocacy_so: "Aqoon-isweydaarsigii qaranka ee Luulyo 2025 waxaa ka qayb galay 180+ qof. Waxaa ka soo baxay shan talo oo ku saabsan fayoobaanta marka la adeegsanayo baraha dhijitaalka ah. Wadahadalkii Maalinta Caalamiga ah ee Caafimaadka Maskaxda ee Oktoobar 2026, xildhibaannadu waxay ballanqaadeen taageero siyaasadeed oo ay u fidiyaan hindisayaasha ay bulshadu hoggaamiso.",
};

/** The organization settings document, with every known key present (empty string when unset). */
export async function getSiteSettings(): Promise<SiteSettings> {
  const db = await getDb();
  const doc = await db.collection("site_settings").findOne({ _id: SITE_ID as never });
  const settings: SiteSettings = {};
  for (const key of siteKeys()) {
    settings[key] = String(doc?.[key] ?? "");
  }
  return settings;
}

/** Public profile copy fills empty dashboard fields. */
export async function getPublicSiteSettings(): Promise<SiteSettings> {
  const settings = await getSiteSettings();
  const publicSettings = { ...settings };
  for (const [key, value] of Object.entries(PROFILE_DEFAULTS)) {
    const baseKey = key.endsWith("_so") ? key.slice(0, -3) : key;
    if (key.startsWith("leader_") && settings.leader_name.trim()) continue;
    if (!settings[key].trim() && !settings[baseKey].trim()) {
      publicSettings[key] = value;
    }
  }
  if (!settings.leader_name.trim()) publicSettings.leader_photo = "";
  return publicSettings;
}

/** The uploaded photo for a website slot, or the bundled default when none is set. */
export function siteImage(settings: SiteSettings, key: SiteImageKey): string {
  return settings[key]?.trim() || SITE_IMAGE_DEFAULTS[key];
}

export type ContactInfo = { email: string; phone: string; address: string };

export function getContact(settings: SiteSettings, lang: Lang): ContactInfo {
  return {
    email: settings.contact_email.trim() || CONTACT_FALLBACK.email,
    phone: settings.contact_phone.trim() || CONTACT_FALLBACK.phone,
    address: localized(settings, "contact_address", lang) ||
      (lang === "so" ? CONTACT_FALLBACK.addressSo : CONTACT_FALLBACK.address),
  };
}
