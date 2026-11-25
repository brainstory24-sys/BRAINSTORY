import { NextResponse } from "next/server";
import { limited } from "@/lib/api-guard";
import { getSessionProfile } from "@/lib/auth";
import { subscribersCollection } from "@/lib/subscribers";

/** A spreadsheet would run a cell that starts with = + - or @ as a formula, so those get a leading quote. */
function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const profile = await getSessionProfile();
  if (!profile || !["admin", "super_admin"].includes(profile.role)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  const blocked = limited(request, `subscribers-export:${profile.id}`, 10, 60_000);
  if (blocked) return blocked;

  const collection = await subscribersCollection();
  const rows = await collection.find({}).sort({ created_at: -1 }).toArray();

  const lines = ["email,status,subscribed_on,confirmed_on"];
  for (const row of rows) {
    lines.push(
      [row.email, row.status, row.created_at.slice(0, 10), (row.confirmed_at ?? "").slice(0, 10)].map(csvCell).join(","),
    );
  }

  return new NextResponse(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="subscribers.csv"',
      "Cache-Control": "no-store",
    },
  });
}
