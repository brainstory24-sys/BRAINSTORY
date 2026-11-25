import type { Metadata } from "next";
import LegalPage, { type LegalSection } from "@/components/LegalPage";
import { getLang, pick } from "@/lib/i18n";
import { getContact, getSiteSettings } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy | Brain Story Organization",
  description: "How Brain Story Organization handles personal information on this website.",
};

export const dynamic = "force-dynamic";

const UPDATED = "28 October 2026";
const UPDATED_SO = "28 Oktoobar 2026";

export default async function PrivacyPage() {
  const lang = await getLang();
  const contact = getContact(await getSiteSettings(), lang);

  const sectionsEn: LegalSection[] = [
    {
      heading: "Who we are",
      paragraphs: [
        `This website is run by Brain Story Organization (BSO), based in ${contact.address}. This policy explains what personal information the website handles and why. You can reach us at ${contact.email}.`,
      ],
    },
    {
      heading: "Information we handle",
      items: [
        "Messages you send us. The contact form on this website does not send anything to our servers. When you press Send, it opens your own email app with your message ready to send. We receive only what you choose to email us.",
        "Donations. This website does not take payments and does not store card or mobile money details. If a donation link is shown on the Donate page, it takes you to an external page that has its own privacy policy.",
        "Email updates. If you subscribe, we store your email address, the date you subscribed and whether you confirmed it. We send a confirmation email first and only then send updates about our work. Every email has an unsubscribe link, and you can also ask us to remove you.",
        "Staff accounts. For the few people who manage the website, we store a name, email address, role, an optional phone number, job title and profile photo, and a password that is saved only in a scrambled form (a one-way hash).",
        "Content we publish. Articles, photos and testimonials are published only for people who have given us written consent. Testimonials are hidden on the website until consent is recorded.",
        "Technical data. Like most websites, our servers and hosting provider may record technical information such as IP address, browser type and the pages requested. This is used to keep the site secure and working.",
      ],
    },
    {
      heading: "Cookies and browser storage",
      paragraphs: ["We use only what the website needs to work. There are no advertising or analytics cookies, and we do not track visitors across other websites."],
      items: [
        "lang: remembers whether you chose English or Somali. It is kept for one year.",
        "brainstory_session: used only when staff sign in to the dashboard. It expires after seven days or when you sign out.",
        "site-theme (browser storage): remembers whether you chose light or dark display.",
      ],
    },
    {
      heading: "Services from other companies",
      paragraphs: ["Some parts of the website load from other providers, which can see your IP address when your browser requests them:"],
      items: [
        "Google Fonts, for the website's typefaces and icons.",
        "Google Maps, for the map on the Contact page.",
        "ImageKit, which stores and delivers images and documents we upload.",
        "MongoDB Atlas, which hosts the website's database.",
        "Resend, our email delivery provider, which sends the confirmation and update emails to subscribers.",
        "WhatsApp, only if you click the chat button, which opens WhatsApp.",
      ],
    },
    {
      heading: "How we use information",
      items: [
        "To reply to your messages and requests.",
        "To run, secure and improve the website.",
        "To publish stories, photos and testimonials you have agreed to share.",
      ],
      paragraphs: ["We do not sell personal information."],
    },
    {
      heading: "How long we keep it",
      paragraphs: [
        "We keep emails for as long as we need them to respond and to keep a record of our work. Staff account details are kept while the person has access to the dashboard. Published stories and testimonials stay online until the person asks us to remove them.",
      ],
    },
    {
      heading: "Your choices",
      paragraphs: [
        `You can ask us to show, correct or delete the personal information we hold about you, or to withdraw consent for a photo, story or testimonial, by writing to ${contact.email}. We will respond as soon as we reasonably can.`,
      ],
    },
    {
      heading: "Children",
      paragraphs: [
        "This website is not aimed at children and does not knowingly collect personal information from them. Photos or stories involving children are published only with the consent of a parent or guardian.",
      ],
    },
    {
      heading: "Security",
      paragraphs: [
        "Access to the dashboard requires a personal account, and passwords are stored in hashed form. No system is completely secure, so please tell us at once if you think your information has been exposed.",
      ],
    },
    {
      heading: "Changes to this policy",
      paragraphs: ["If we change how the website handles information, we will update this page and the date at the top."],
    },
    {
      heading: "Contact",
      paragraphs: [`Questions about this policy can be sent to ${contact.email}.`],
    },
  ];

  const sectionsSo: LegalSection[] = [
    {
      heading: "Cidda aan nahay",
      paragraphs: [
        `Boggan waxaa maamula Brain Story Organization (BSO), oo fadhigeedu yahay ${contact.address}. Siyaasaddan waxay sharxaysaa macluumaadka shakhsiga ah ee boggu maamulo iyo sababta. Waxaad nala xiriiri kartaa ${contact.email}.`,
      ],
    },
    {
      heading: "Macluumaadka aan maamulno",
      items: [
        "Fariimaha aad noo dirto. Foomka xiriirka ee boggan wax server-yadayada ma gaarsiiyo. Marka aad riixdo Dir, wuxuu furaa appka email-kaaga isagoo fariintaada diyaar u ah in la diro. Waxaan helnaa kaliya waxa aad doorato inaad noogu email-gareyso.",
        "Deeqaha. Boggan lacag ma qaato, mana kaydiyo xogta kaarka ama lacagta mobaylka. Haddii xiriir deeq lagu muujiyo bogga Deeq bixi, wuxuu ku geynayaa bog dibadda ah oo leh siyaasaddiisa asturnaanta.",
        "Wararka email-ka. Haddii aad is-qorto, waxaan kaydinnaa cinwaanka email-kaaga, taariikhda aad is-qortay iyo inaad xaqiijisay iyo in kale. Marka hore waxaan kuu dirnaa email xaqiijin ah, ka dibna oo keliya waxaan kuu soo dirnaa wararka shaqadayada. Email kasta wuxuu leeyahay xiriir iska-qaadis, waadna nala codsan kartaa inaan ku saarno.",
        "Akoonnada shaqaalaha. Dadka tiro yar ee maamula boggan, waxaan kaydinnaa magac, cinwaan email, door, lambar taleefan (ikhtiyaari), jagada shaqo iyo sawirka profile-ka, iyo erayga sirta ah oo la kaydiyo oo keliya qaab isku-dhafan (hash hal-dhinac ah).",
        "Waxa aan daabacno. Maqaallada, sawirrada iyo markhaatiyada waxaa la daabacaa oo keliya dadka noo ogolaaday qoraal ahaan. Markhaatiyada waa la qariyaa illaa ogolaanshaha la diiwaangeliyo.",
        "Xogta farsamo. Sida boggag badan, server-yadayada iyo bixiyaha martigelinta waxay duubi karaan macluumaad farsamo sida IP address, nooca browser-ka iyo boggagga la codsaday. Tani waxay u adeegtaa ilaalinta ammaanka iyo shaqada boggu.",
      ],
    },
    {
      heading: "Cookies iyo kaydka browser-ka",
      paragraphs: ["Waxaan isticmaalnaa kaliya waxa uu boggu u baahan yahay si uu u shaqeeyo. Ma jiraan cookies xayeysiis ama falanqayn ah, mana raacno booqdayaasha boggag kale."],
      items: [
        "lang: wuxuu xasuustaa inaad doortay Ingiriisi ama Soomaali. Waxaa la kaydiyaa hal sano.",
        "brainstory_session: waxaa la isticmaalaa oo keliya marka shaqaalaha ay dashboard-ka gelaan. Wuxuu dhacaa toddobo maalmood ka dib ama marka aad ka baxdo.",
        "site-theme (kaydka browser-ka): wuxuu xasuustaa inaad doortay muuqaal iftiin ama mugdi.",
      ],
    },
    {
      heading: "Adeegyo ka yimid shirkado kale",
      paragraphs: ["Qaar ka mid ah qaybaha boggu waxay ka soo shubmaan bixiyeyaal kale, kuwaas oo arki kara IP address-kaaga marka browser-kaagu codsado:"],
      items: [
        "Google Fonts, xarfaha iyo icons-ka boggu.",
        "Google Maps, khariidadda ku jirta bogga Nala xiriir.",
        "ImageKit, oo kaydiya oo gaarsiiya sawirrada iyo dukumentiyada aan soo geliyo.",
        "MongoDB Atlas, oo martigeliya xogta boggu.",
        "Resend, bixiyaha gaarsiinta email-ka, oo u diraya email-ada xaqiijinta iyo wararka dadka is-qoray.",
        "WhatsApp, oo keliya haddii aad riixdo badhanka sheekada, kaas oo furaya WhatsApp.",
      ],
    },
    {
      heading: "Sida aan u isticmaalno macluumaadka",
      items: [
        "Si aan uga jawaabno fariimahaaga iyo codsiyadaada.",
        "Si aan u maamulno, u ilaalino oo u horumarino boggan.",
        "Si aan u daabacno sheekooyinka, sawirrada iyo markhaatiyada aad oggolaatay inaad wadaagto.",
      ],
      paragraphs: ["Macluumaadka shakhsiga ah ma iibino."],
    },
    {
      heading: "Muddada aan kaydino",
      paragraphs: [
        "Waxaan kaydinnaa email-ada inta aan u baahanahay si aan uga jawaabno oo aan u haysano diiwaan shaqadayada. Faahfaahinta akoonka shaqaalaha waa la kaydiyaa inta qofku gaaro dashboard-ka. Sheekooyinka iyo markhaatiyada la daabacay waxay ku jiraan online illaa qofku naga codsado inaan ka saarno.",
      ],
    },
    {
      heading: "Doorashooyinkaaga",
      paragraphs: [
        `Waad nala codsan kartaa inaan ku tusno, sixno ama tirtirno macluumaadka shakhsiga ah ee aan kaa haysanno, ama aad ka noqoto oggolaanshaha sawir, sheeko ama markhaati, adigoo u qoraya ${contact.email}. Waxaan ka jawaabi doonaa sida ugu dhaqsaha badan ee macquulka ah.`,
      ],
    },
    {
      heading: "Carruurta",
      paragraphs: [
        "Boggan ma loogu talagalin carruurta, mana ruugo ururin macluumaad shakhsi ah oo ka yimid iyaga. Sawirrada ama sheekooyinka ku lug leh carruurta waxaa la daabacaa oo keliya oggolaanshaha waalidka ama masuulka.",
      ],
    },
    {
      heading: "Ammaanka",
      paragraphs: [
        "Gelitaanka dashboard-ka wuxuu u baahan yahay akoon shakhsi ah, erayada sirta ahna waxaa lagu kaydiyaa qaab hash ah. Nidaam toos ah oo gebi ahaanba ammaan ah ma jiro, sidaa darteed fadlan isla markiiba noo sheeg haddii aad u malaynayso in macluumaadkaagii soo baxay.",
      ],
    },
    {
      heading: "Isbeddellada siyaasaddan",
      paragraphs: ["Haddii aan beddelno sida boggu u maamulo macluumaadka, waxaan cusboonaysiin doonaa boggan iyo taariikhda sare ku qoran."],
    },
    {
      heading: "Xiriir",
      paragraphs: [`Su'aalaha ku saabsan siyaasaddan waxaa loo diri karaa ${contact.email}.`],
    },
  ];

  return (
    <LegalPage
      intro={pick(
        lang,
        "What personal information this website handles, why, and the choices you have.",
        "Macluumaadka shakhsiga ah ee boggani maamulo, sababta, iyo doorashooyinka aad leedahay.",
      )}
      sections={lang === "so" ? sectionsSo : sectionsEn}
      title={pick(lang, "Privacy Policy", "Siyaasadda Asturnaanta")}
      updated={lang === "so" ? UPDATED_SO : UPDATED}
    />
  );
}
