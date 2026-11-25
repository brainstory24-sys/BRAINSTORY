// Client-safe program types and defaults (no database imports).

export type Program = {
  id: string;
  title: string;
  description: string;
  /** Optional Somali versions, shown when the visitor chooses Somali. */
  title_so?: string;
  description_so?: string;
  icon: string;
  image_url?: string;
  status: "draft" | "published";
  sort_order: number;
};

/** Icons offered in the dashboard picker (Material Symbols names). */
export const PROGRAM_ICONS = [
  "campaign",
  "diversity_1",
  "e911_emergency",
  "health_and_safety",
  "volunteer_activism",
  "psychology",
  "groups",
  "school",
  "favorite",
  "handshake",
  "family_restroom",
  "medical_services",
  "forum",
  "spa",
  "emoji_people",
  "menu_book",
];

export const DEFAULT_PROGRAMS: Omit<Program, "id">[] = [
  {
    icon: "campaign",
    title: "Awareness & Education",
    title_so: "Wacyigelin iyo Waxbarasho",
    description_so:
      "Ololayaasha dadweynuhu waxay adeegsadaan warbaahinta Soomaaliga, gabayada, sheekooyinka iyo fanka si loo yareeyo ceebaynta. Wadahadallada bulshadu waxay ka jawaabaan fikradaha khaldan, dugsiyaduna waxay baraan fahamka shucuurta, xallinta khilaafaadka iyo maaraynta walbahaarka.",
    description:
      "Public campaigns use Somali media, poetry, storytelling and the arts to reduce stigma. Community dialogues address myths and build emotional resilience, while school programmes teach emotional literacy, conflict resolution and stress management.",
    status: "published",
    sort_order: 1,
  },
  {
    icon: "diversity_1",
    title: "Counselling & Psychological Support",
    title_so: "La-talin iyo Taageero Nafsiyeed",
    description_so:
      "Kooxo ay hoggaamiyaan dadka isku waayo-aragnimada ah ama daaweeyayaashu waxay taageeraan dadka ka badbaaday dagaalka, rabshadaha iyo barakaca. Daryeelka dhaawaca nafsiga ahi wuxuu adeegsadaa habab cilmi ku salaysan sida daaweynta garashada iyo hab-dhaqanka. La-talinta qoysku waxay wax ka qabataa khilaafaadka uu barakacu sii xumeeyey.",
    description:
      "Peer-led and therapist-led groups support survivors of war, violence and displacement. Trauma-focused care includes evidence-based approaches such as cognitive behavioural therapy. Family counselling addresses rifts deepened by displacement.",
    status: "published",
    sort_order: 2,
  },
  {
    icon: "e911_emergency",
    title: "Crisis Response & Intervention",
    title_so: "Wax ka qabashada Xaaladaha Degdegga ah",
    description_so:
      "Barnaamijku wuxuu ka kooban yahay wacyigelinta ka hortagga isdilka iyo taageerada ka dambaysa xaaladaha adag, taageerada nafsi-bulsho ee ka dambaysa qaraxyada, fatahaadaha iyo dagaallada, iyo tababarka macallimiinta, imaamyada iyo hoggaamiyeyaasha bulshada.",
    description:
      "The programme includes suicide prevention awareness and post-crisis support, psychosocial support after bombings, floods and armed clashes, and training for teachers, imams and community leaders to recognise and respond to emergencies.",
    status: "published",
    sort_order: 3,
  },
  {
    icon: "health_and_safety",
    title: "Protection & Psychosocial Support",
    title_so: "Ilaalin iyo Taageero Nafsi-bulsho",
    description_so:
      "Waxaan bixinnaa gargaarka koowaad ee nafsiga ah, maaraynta kiisaska ee ku salaysan baahida dadka ka badbaaday rabshadaha iyo gudbin ammaan ah. Barnaamijku wuxuu taageeraa carruurta ay saameeyeen dhaawaca nafsiga ah, agoonnimada ama qorista, iyo sidoo kale dadka naafada ah, dhallinyarada iyo dadka la nool HIV. Hawlaha waxaa ka mid ah barashada xirfadaha bulsho iyo shucuureed ee carruurta, baaritaanka HIV iyo kulamada bogsiinta.",
    description:
      "We provide psychological first aid, survivor-centred case management and safe referrals. The programme supports children affected by trauma, orphanhood or recruitment, as well as persons with disabilities, youth and people living with HIV. Activities include social and emotional learning for children, HIV testing and healing circles.",
    status: "published",
    sort_order: 4,
  },
  {
    icon: "volunteer_activism",
    title: "Community Healing & Peacebuilding",
    title_so: "Bogsiinta Bulshada iyo Dhisidda Nabadda",
    description_so:
      "Kulamada bogsiintu waxay isu keenaan jiilasha si ay uga wada hadlaan dhaawaca nafsiga ah, colaadaha beelaha iyo ka hortagga xagjirnimada rabshadaha wadata. Kooxaha isku filka ahi waxay taageeraan dadka la tacaalaya murugada, dhaawaca nafsiga ah iyo balwadda. Hoggaamiyeyaasha diintuna waxay isku xiraan taageerada diinta iyo caafimaadka maskaxda.",
    description:
      "Healing circles bring generations together to discuss trauma, clan conflict and preventing violent extremism. Peer networks support people coping with grief, trauma and addiction, while religious leaders help connect faith-based support and mental health.",
    status: "published",
    sort_order: 5,
  },
];
