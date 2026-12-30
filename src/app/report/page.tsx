import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import SiteImage from "@/components/SiteImage";
import { getLang, pick } from "@/lib/i18n";
import { getReport, type ReportBlock } from "@/lib/report";
import { notFound } from "next/navigation";

const TITLE = "National Forum on Intergenerational Trauma in Somalia";

export async function generateMetadata(): Promise<Metadata> {
  const report = await getReport();
  return {
    title: "Report: National Forum on Intergenerational Trauma 2026 | Brain Story Organization",
    description:
      "Narrative report of the National Forum on Intergenerational Trauma in Somalia, held in Mogadishu on 18 December 2026: proceedings, programme results and recommendations.",
    openGraph: report ? { images: [{ url: report.cover }] } : undefined,
  };
}

const PAD = "px-4 sm:px-8 lg:px-12";
const TEXT = "leading-relaxed text-slate-700 dark:text-slate-300";
const RULE = "border-neutral-soft dark:border-slate-700";

// Participants per activity, as charted in the report (Figures 1 and 2).
const ACTIVITIES = [
  { name: "Mogadishu, Protection to Resilience Forum (Sep)", total: 50 },
  { name: "Mogadishu, Community Dialogue (Jun)", total: 40, women: 24 },
  { name: "Dhusamareb (Oct)", total: 25 },
  { name: "Adado (Oct)", total: 25, women: 20 },
  { name: "Barawe (Dec)", total: 25, women: 10 },
  { name: "Jowhar (Jul)", total: 20, women: 7 },
  { name: "Galkacyo (Jul)", total: 20 },
  { name: "Mogadishu, Mental Health in Protection Services", total: 20, women: 13 },
];

function Chart({ caption, bySex }: { caption: string; bySex?: boolean }) {
  const rows = bySex ? ACTIVITIES.filter((row) => row.women !== undefined) : ACTIVITIES;
  const max = Math.max(...rows.map((row) => row.total));

  return (
    <figure className={`mt-6 rounded-lg border p-4 sm:p-5 ${RULE}`}>
      <ul className="space-y-3">
        {rows.map((row) => (
          <li key={row.name} className="text-sm">
            <div className="flex justify-between gap-4">
              <span>{row.name}</span>
              <span className="shrink-0 font-bold tabular-nums">
                {bySex ? `${row.women} women, ${row.total - (row.women ?? 0)} men` : row.total}
              </span>
            </div>
            <div aria-hidden className="mt-1 flex h-2.5" style={{ width: `${(row.total / max) * 100}%` }}>
              {bySex ? (
                <>
                  <span className="bg-accent" style={{ width: `${((row.women ?? 0) / row.total) * 100}%` }} />
                  <span className="flex-1 bg-primary dark:bg-slate-400" />
                </>
              ) : (
                <span className="flex-1 bg-primary dark:bg-slate-400" />
              )}
            </div>
          </li>
        ))}
      </ul>
      <figcaption className="mt-4 text-sm text-slate-500 dark:text-slate-400">{caption}</figcaption>
    </figure>
  );
}

function Block({ block }: { block: ReportBlock }) {
  switch (block.type) {
    case "p":
      return <p className={`mt-4 ${TEXT}`}>{block.text}</p>;
    case "h3":
      return (
        <h3 className="mt-8 text-lg font-bold">
          {block.text}
          {block.note ? <span className="ml-2 text-sm font-medium text-slate-500 dark:text-slate-400">{block.note}</span> : null}
        </h3>
      );
    case "list":
      return (
        <ul className={`mt-4 list-disc space-y-2 pl-6 ${TEXT}`}>
          {block.items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      );
    case "callout":
      return (
        <div className="mt-6 border-l-4 border-accent bg-[#f3f6f5] p-5 dark:bg-white/5">
          {block.paragraphs.map((text, index) => (
            <p key={index} className="font-semibold leading-relaxed [&+p]:mt-2">
              {text}
            </p>
          ))}
          {block.items ? (
            <ul className={`mt-3 list-disc space-y-2 pl-5 ${TEXT}`}>
              {block.items.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          ) : null}
        </div>
      );
    case "stats":
      return (
        <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-[repeat(auto-fit,minmax(130px,1fr))]">
          {block.items.map((item, index) => (
            <div key={index} className={`flex flex-col border-t-2 pt-3 ${RULE}`}>
              <dt className="order-2 mt-1 text-sm text-slate-600 dark:text-slate-300">{item.label}</dt>
              <dd className="text-2xl font-extrabold tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>
      );
    case "table":
      return (
        <div className="mt-6 overflow-x-auto">
          <table className={`w-full border-collapse text-left text-sm ${block.head.length > 2 ? "min-w-[640px]" : ""}`}>
            <thead>
              <tr className="bg-[#f3f6f5] dark:bg-white/5">
                {block.head.map((cell, index) => (
                  <th key={index} className={`border-b px-3 py-2.5 font-bold ${RULE}`} scope="col">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className={`border-b align-top ${RULE}`}>
                  {row.map((cell, cellIndex) => {
                    const href = cellIndex === row.length - 1 ? block.links?.[rowIndex] : null;
                    return (
                      <td key={cellIndex} className="px-3 py-2.5 leading-relaxed text-slate-700 dark:text-slate-300">
                        {href ? (
                          <a className="font-bold text-accent hover:underline" href={href} rel="noopener noreferrer" target="_blank">
                            {cell}
                          </a>
                        ) : (
                          cell
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "figures":
      return (
        <div className={`mt-6 grid gap-4 ${block.items.length > 1 ? "sm:grid-cols-2" : ""}`}>
          {block.items.map((item) => (
            <figure key={item.image}>
              <div className="relative aspect-[3/2] overflow-hidden rounded-lg">
                <SiteImage
                  alt={item.caption}
                  className="object-cover"
                  fill
                  sizes={block.items.length > 1 ? "(max-width: 640px) 100vw, 420px" : "(max-width: 1024px) 100vw, 860px"}
                  src={item.image}
                />
              </div>
              <figcaption className="mt-2 text-sm text-slate-500 dark:text-slate-400">{item.caption}</figcaption>
            </figure>
          ))}
        </div>
      );
    case "link":
      return (
        <p className="mt-3">
          <a className="font-semibold text-accent hover:underline" href={block.href} rel="noopener noreferrer" target="_blank">
            {block.label}
          </a>
        </p>
      );
    case "activityChart":
      return <Chart caption={block.caption} />;
    case "sexChart":
      return <Chart bySex caption={block.caption} />;
  }
}

export default async function ReportPage() {
  const report = await getReport();
  if (!report) notFound();

  const lang = await getLang();
  const contents = pick(lang, "Contents", "Tusmada");
  const links = (
    <ul className="mt-3 space-y-1">
      {report.sections.map((section) => (
        <li key={section.id}>
          <a className="block py-1 text-sm text-slate-600 hover:text-accent dark:text-slate-300" href={`#${section.id}`}>
            {section.title}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <main className="flex min-h-screen flex-col bg-white text-primary dark:bg-background-dark dark:text-slate-100">
      <Header />

      <PageHero
        image={report.cover}
        subtitle={pick(
          lang,
          "Narrative report of the forum held on Friday, 18 December 2026 at Samaan Hall, Mogadishu. Organised by Brain Story Organization with programme support from UNDP Somalia and funding from the Korea International Cooperation Agency (KOICA).",
          "Warbixinta madasha la qabtay Jimcaha, 18 Disembar 2026, Samaan Hall, Muqdisho. Waxaa soo qabanqaabisay Brain Story Organization, iyadoo ay taageerayso UNDP Somalia, maalgelintana ay bixisay Korea International Cooperation Agency (KOICA). Warbixinta buuxda waxay ku qoran tahay Ingiriisi.",
        )}
        title={pick(lang, TITLE, "Madasha Qaran ee Dhaawaca Nafsiga ah ee Jiilalka Isu Gudba ee Soomaaliya")}
      />

      <section className={`w-full ${PAD} pb-20 pt-10`}>
        <div className="mx-auto grid max-w-(--public-shell-width) gap-10 lg:grid-cols-12">
          <aside className="lg:col-span-3">
            <details className={`rounded-md border p-4 lg:hidden ${RULE}`}>
              <summary className="cursor-pointer font-bold">{contents}</summary>
              {links}
            </details>
            <nav aria-label={contents} className="sticky top-28 hidden max-h-[calc(100vh-8rem)] overflow-y-auto lg:block">
              <h2 className="font-bold">{contents}</h2>
              {links}
            </nav>
          </aside>

          <article className="min-w-0 lg:col-span-9" lang="en">
            {report.sections.map((section) => (
              <section key={section.id} className={`scroll-mt-28 border-t py-10 first:border-t-0 first:pt-0 ${RULE}`} id={section.id}>
                <h2 className="text-2xl font-extrabold">{section.title}</h2>
                {section.blocks.map((block, index) => (
                  <Block key={index} block={block} />
                ))}
              </section>
            ))}
          </article>
        </div>
      </section>

      <Footer />
    </main>
  );
}
