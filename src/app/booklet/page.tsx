import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import BookletViewer from "@/components/BookletViewer";
import { BOOKLET_PAGES, bookletSections } from "@/lib/booklet";
import { getLang, pick } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Programme Activity Booklet 2026 | Brain Story Organization",
  description:
    "Read the Breaking the Cycle Programme Activity Booklet 2026: activity reports from six locations across Somalia, findings and recommendations for policy makers.",
  openGraph: {
    images: [{ url: "/booklet/p01.jpg", width: 1118, height: 1588 }],
  },
};

const PAD = "px-4 sm:px-8 lg:px-12";

export default async function BookletPage() {
  const lang = await getLang();

  const labels = {
    loading: pick(lang, "Loading pages, {done} of {n}", "Bogagga waa la soo rarayaa, {done} ee {n}"),
    failed: pick(
      lang,
      "The page-turning view could not start in this browser. Please try another browser.",
      "Aragtida bogagga la rogrogo kuma shaqayn karin browser-kan. Fadlan isku day browser kale.",
    ),
    first: pick(lang, "First page", "Bogga ugu horreeya"),
    previous: pick(lang, "Previous page", "Bogga hore"),
    next: pick(lang, "Next page", "Bogga xiga"),
    last: pick(lang, "Last page", "Bogga ugu dambeeya"),
    goTo: pick(lang, "Go to section", "U gudub qaybta"),
    fullscreen: pick(lang, "Full screen", "Shaashadda oo dhan"),
    exitFullscreen: pick(lang, "Exit full screen", "Ka bax shaashadda oo dhan"),
    zoomIn: pick(lang, "Zoom in", "Weyneey"),
    zoomOut: pick(lang, "Zoom out", "Yaree"),
    cover: pick(lang, "Cover", "Daboolka"),
    pageOf: pick(lang, "Page {a} of {n}", "Bogga {a} ee {n}"),
    pagesOf: pick(lang, "Pages {a} and {b} of {n}", "Bogagga {a} iyo {b} ee {n}"),
    pageAlt: pick(lang, "Booklet page {n}", "Bogga {n} ee buug-yaraha"),
  };

  return (
    <main className="bg-background-light dark:bg-background-dark text-primary dark:text-slate-100 min-h-screen flex flex-col">
      <Header />

      <PageHero
        title={pick(lang, "Programme Activity Booklet 2026", "Buug-yaraha Hawlaha Barnaamijka 2026")}
        subtitle={pick(
          lang,
          "The Breaking the Cycle programme in six locations across Somalia: activity reports, what changed, and recommendations for policy makers.",
          "Barnaamijka Breaking the Cycle ee lix goobood oo Soomaaliya ah: warbixinnada hawlaha, waxa isbeddelay, iyo talooyin loogu talagalay siyaasad-dejiyeyaasha.",
        )}
      />

      <section className={`w-full ${PAD} pb-16 pt-8 md:pb-20`}>
        <div className="mx-auto max-w-(--public-shell-width)">
          <BookletViewer labels={labels} pages={BOOKLET_PAGES} sections={bookletSections(lang)} />
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {pick(
              lang,
              "Drag a page corner, use the arrows, or press the left and right arrow keys to turn pages. Use the zoom buttons to enlarge the text, then scroll to read. The booklet is published in English.",
              "Rog bogga adigoo xagasha ka jiidaya, isticmaal fallaadhaha, ama riix fallaadhaha bidix iyo midig ee kiiboodhka. Badhamada weyneynta ku weynee qoraalka, kadibna scroll ku samee si aad u akhrido. Buug-yarahan waxaa lagu daabacay Ingiriisi.",
            )}
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
