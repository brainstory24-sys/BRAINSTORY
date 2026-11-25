import { NextResponse } from "next/server";
import { badRequest, cleanFormText, limited, readJson } from "@/lib/api-guard";
import { getSessionProfile } from "@/lib/auth";
import { emailConfigured } from "@/lib/email";
import { isValidHttpUrl } from "@/lib/images";
import { sendUpdateToSubscribers } from "@/lib/subscribers";

type Payload = { subject?: unknown; message?: unknown; link?: unknown; link_label?: unknown };

/** Sends a written update to every confirmed subscriber. Admins only. */
export async function POST(request: Request) {
  const blocked = limited(request, "subscribers-send", 5, 60 * 60 * 1000);
  if (blocked) return blocked;

  const profile = await getSessionProfile();
  if (!profile || !["admin", "super_admin"].includes(profile.role)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  if (!emailConfigured()) {
    return badRequest("Email delivery is not set up yet. Add RESEND_API_KEY and EMAIL_FROM to the server settings.");
  }

  const payload = await readJson<Payload>(request, 50_000);
  if (!payload) return badRequest();

  const subject = cleanFormText(payload.subject);
  const message = cleanFormText(payload.message, true);
  const link = typeof payload.link === "string" ? payload.link.trim() : "";
  const linkLabel = cleanFormText(payload.link_label) || "Read more";

  if (subject.length < 3 || subject.length > 150) return badRequest("The subject must be 3 to 150 characters.");
  if (message.length < 1 || message.length > 5000) return badRequest("The message must be 1 to 5000 characters.");
  if (link && !isValidHttpUrl(link)) return badRequest("The link must start with http:// or https://");
  if (linkLabel.length > 60) return badRequest("The button text is too long.");

  const paragraphs = message
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);

  const result = await sendUpdateToSubscribers({
    subject,
    heading: subject,
    paragraphs,
    button: link ? { label: linkLabel, url: link } : undefined,
  });

  return NextResponse.json({ success: true, ...result });
}
