import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { badRequest, cleanFormText, limited, readJson } from "@/lib/api-guard";
import { getSessionProfile } from "@/lib/auth";
import { getDb } from "@/lib/db/mongodb";
import { getReport, REPORT_ID, reportCollection } from "@/lib/report";

// Only wording can be edited: these keys (structure, photos and links) always keep their stored value.
const LOCKED = new Set(["id", "type", "image", "href", "links"]);
const MAX_LENGTH = 5000;

/** Copies edited text onto the stored shape. Returns undefined when the shapes do not match. */
function withText(current: unknown, edited: unknown): unknown {
  if (typeof current === "string") {
    return typeof edited === "string" && edited.length <= MAX_LENGTH ? cleanFormText(edited, true) : undefined;
  }
  if (Array.isArray(current)) {
    if (!Array.isArray(edited) || edited.length !== current.length) return undefined;
    const items = current.map((item, index) => withText(item, edited[index]));
    return items.includes(undefined) ? undefined : items;
  }
  if (current && typeof current === "object") {
    if (!edited || typeof edited !== "object") return undefined;
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(current)) {
      result[key] = LOCKED.has(key) ? value : withText(value, (edited as Record<string, unknown>)[key]);
      if (result[key] === undefined) return undefined;
    }
    return result;
  }
  return current;
}

export async function PUT(request: Request) {
  const blocked = limited(request, "api-write", 90, 60_000);
  if (blocked) return blocked;

  const profile = await getSessionProfile();
  if (!profile || !["admin", "super_admin"].includes(profile.role)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const payload = await readJson<{ sections?: unknown }>(request);
  const report = await getReport();
  if (!payload || !report) return badRequest();

  const sections = withText(report.sections, payload.sections) as typeof report.sections | undefined;
  if (!sections) return badRequest("The report text could not be saved. Reload the page and try again.");

  await reportCollection(await getDb()).updateOne(
    { _id: REPORT_ID },
    { $set: { sections, updated_at: new Date().toISOString() } },
  );
  revalidatePath("/report");
  return NextResponse.json({ success: true });
}
