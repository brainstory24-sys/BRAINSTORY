import type { Metadata } from "next";
import LegalPage, { type LegalSection } from "@/components/LegalPage";
import { getLang, pick } from "@/lib/i18n";
import { getContact, getSiteSettings } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms and Conditions | Brain Story Organization",
  description: "The terms for using the Brain Story Organization website.",
};

export const dynamic = "force-dynamic";

const UPDATED = "28 October 2026";
const UPDATED_SO = "28 Oktoobar 2026";

export default async function TermsPage() {
  const lang = await getLang();
  const contact = getContact(await getSiteSettings(), lang);

  const sectionsEn: LegalSection[] = [
    {
      heading: "Using this website",
      paragraphs: [
        "These terms apply to your use of the Brain Story Organization (BSO) website. By using the website you agree to them. If you do not agree, please do not use it.",
      ],
    },
    {
      heading: "General information only",
      paragraphs: [
        "The content on this website is general information about our work and about mental health. It is not medical advice and does not replace care from a qualified professional. If you or someone else is in immediate danger, contact your local emergency services.",
      ],
    },
    {
      heading: "What you may and may not do",
      paragraphs: ["You may read, share links to and print pages for your own, non-commercial use. You agree not to:"],
      items: [
        "Try to get into the dashboard or any part of the website you are not authorised to use.",
        "Test, scan or interfere with the security of the website, or overload it.",
        "Upload or send anything harmful, unlawful or that infringes someone else's rights.",
        "Copy the website's content in bulk, or present it as your own.",
      ],
    },
    {
      heading: "Ownership of content",
      paragraphs: [
        "The text, logos, photos and documents on this website belong to BSO or to the people and organizations that gave us permission to use them. Photos and stories of individuals are published with their consent and may not be reused without permission. To use any content beyond sharing a link, please ask us first.",
      ],
    },
    {
      heading: "Donations",
      paragraphs: [
        "This website does not process payments. Where a donation link is provided, the payment is handled by a separate provider under its own terms. BSO is not responsible for how that provider processes your payment. For questions about a donation, contact us.",
      ],
    },
    {
      heading: "Links to other websites",
      paragraphs: [
        "The website links to other websites, including partners and the services named in our Privacy Policy. We do not control them and are not responsible for their content or practices.",
      ],
    },
    {
      heading: "Accuracy and availability",
      paragraphs: [
        "We take care to keep the website accurate and available, but it is provided as it is. We may change, pause or remove any part of it at any time, and we do not promise that it will always be free of errors or interruptions.",
      ],
    },
    {
      heading: "Limits on our responsibility",
      paragraphs: [
        "To the extent the law allows, BSO is not liable for loss or damage that results from using the website or relying on its content. Nothing in these terms limits any responsibility that cannot legally be limited.",
      ],
    },
    {
      heading: "Changes to these terms",
      paragraphs: ["We may update these terms. The date at the top shows when they last changed, and continuing to use the website means you accept the updated terms."],
    },
    {
      heading: "Contact",
      paragraphs: [`Questions about these terms can be sent to ${contact.email}.`],
    },
  ];

  const sectionsSo: LegalSection[] = [
    {
      heading: "Isticmaalka boggan",
      paragraphs: [
        "Shuruudahan waxay khusaysaa isticmaalkaaga boggaga Brain Story Organization (BSO). Marka aad isticmaasho boggan waxaad ogolaatay shuruudahan. Haddii aadan ogolayn, fadlan ha isticmaalin.",
      ],
    },
    {
      heading: "Macluumaad guud oo keliya",
      paragraphs: [
        "Waxa ku jira boggan waa macluumaad guud oo ku saabsan shaqadayada iyo caafimaadka maskaxda. Ma aha talo caafimaad, mana beddelayo daryeelka khabiir xirfad leh. Haddii adiga ama qof kale uu halis degdeg ah ku jiro, la xiriir adeegyada gurmadka degdegga ah ee deegaankaaga.",
      ],
    },
    {
      heading: "Waxa aad samayn karto iyo waxa aadan samayn karin",
      paragraphs: ["Waad akhrisan kartaa, wadaagi kartaa xiriirrada oo daabaci kartaa boggagga isticmaalkaaga gaarka ah ee aan ganacsi ahayn. Waxaad oggolaatay inaadan:"],
      items: [
        "Isku dayin inaad gasho dashboard-ka ama qayb kasta oo boggu ah oo aan lagu ogolayn.",
        "Tijaabin, iskaanayn ama carqaladeyn ammaanka boggu, ama culayskiisa saarin.",
        "Soo gelin ama dirin wax dhaawac keena, sharci-darro ah ama ku xad-gudbaya xuquuqda qof kale.",
        "Nuqulin wax-ka-kooban boggu si ballaaran, ama u soo bandhigin sidii inuu yahay ka kaaga.",
      ],
    },
    {
      heading: "Lahaanshaha waxa ku jira",
      paragraphs: [
        "Qoraalka, summadaha, sawirrada iyo dukumentiyada boggan waxay leeyihiin BSO ama dadka iyo ururrada noo oggolaaday inaan isticmaalno. Sawirrada iyo sheekooyinka shakhsiyaadka waxaa la daabacaa oggolaanshahooda, lamana dib-u-isticmaali karo ogolaansho la'aan. Si aad u isticmaasho wax-ka-kooban oo ka baxsan wadaagidda xiriir, fadlan marka hore noo weydii.",
      ],
    },
    {
      heading: "Deeqaha",
      paragraphs: [
        "Boggan lacag ma qabto. Meesha xiriir deeq la bixiyo, lacag-bixinta waxaa maamula bixiye gooni ah iyadoo la raacayo shuruudihiisa. BSO masuul ma aha sida bixiyahaasi u maamulo lacag-bixintaada. Su'aalaha ku saabsan deeq, nala soo xiriir.",
      ],
    },
    {
      heading: "Xiriirrada boggag kale",
      paragraphs: [
        "Boggu wuxuu ku xiran yahay boggag kale, oo ay ku jiraan lammaanayaasha iyo adeegyada lagu magacaabay Siyaasadda Asturnaanta. Ma xakameyno, mana masuul nahay waxa ku jira ama hab-dhaqankooda.",
      ],
    },
    {
      heading: "Saxnaanta iyo helitaanka",
      paragraphs: [
        "Waxaan ka taxaddarnaa in boggu sax yahay oo la heli karo, laakiin waxaa la bixiyaa sida uu yahay. Waxaan beddeli karnaa, hakin karnaa ama ka saari karnaa qayb kasta wakhti kasta, mana ballanqaadayno inuu had iyo jeer ka bilaash noqon doono khaladaad ama carqalado.",
      ],
    },
    {
      heading: "Xadka masuuliyaddayada",
      paragraphs: [
        "Inta sharcigu ogolaado, BSO masuul ma aha khasaare ama dhaawac ka dhasha isticmaalka boggu ama isku-halaynta waxa ku jira. Wax ka mid ah shuruudahan ma xadidayo masuuliyad aan sharci ahaan la xadidi karin.",
      ],
    },
    {
      heading: "Isbeddellada shuruudahan",
      paragraphs: ["Waxaan cusboonaysiin karnaa shuruudahan. Taariikhda sare ku qoran waxay muujisaa markii ugu dambaysay ee la beddelay, sii wadidda isticmaalka boggu waxay ka dhigan tahay inaad aqbashay shuruudaha la cusboonaysiiyay."],
    },
    {
      heading: "Xiriir",
      paragraphs: [`Su'aalaha ku saabsan shuruudahan waxaa loo diri karaa ${contact.email}.`],
    },
  ];

  return (
    <LegalPage
      intro={pick(lang, "The terms for using this website.", "Shuruudaha isticmaalka boggan.")}
      sections={lang === "so" ? sectionsSo : sectionsEn}
      title={pick(lang, "Terms and Conditions", "Shuruudaha iyo Qodobbada")}
      updated={lang === "so" ? UPDATED_SO : UPDATED}
    />
  );
}
