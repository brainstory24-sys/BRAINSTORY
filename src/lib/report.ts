import "server-only";
import { getDb } from "@/lib/db/mongodb";

export type ReportBlock =
  | { type: "p"; text: string }
  | { type: "h3"; text: string; note?: string }
  | { type: "list"; items: string[] }
  | { type: "callout"; paragraphs: string[]; items?: string[] }
  | { type: "stats"; items: { value: string; label: string }[] }
  | { type: "table"; head: string[]; rows: string[][]; links?: (string | null)[] }
  | { type: "figures"; items: { image: string; caption: string }[] }
  | { type: "link"; label: string; href: string }
  | { type: "activityChart"; caption: string }
  | { type: "sexChart"; caption: string };

export type ReportSection = { id: string; title: string; blocks: ReportBlock[] };
export type Report = { cover: string; sections: ReportSection[] };

/** The Forum report is one document in the `reports` collection (loaded by scripts/seed-report.ts). */
export const REPORT_ID = "forum-2026";

export function reportCollection(db: Awaited<ReturnType<typeof getDb>>) {
  return db.collection<Report & { _id: string; updated_at: string }>("reports");
}

export async function getReport(): Promise<Report | null> {
  const doc = await reportCollection(await getDb()).findOne({ _id: REPORT_ID });
  return doc ? { cover: doc.cover, sections: doc.sections } : null;
}
