import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { badRequest, cleanFormText, limited, readJson } from "@/lib/api-guard";
import { getSessionProfile } from "@/lib/auth";
import { emailConfigured } from "@/lib/email";
import { isTestEmail, messagesCollection, sendReply } from "@/lib/messages";

/** Emails an answer straight to the person who wrote through the contact form. Admins only. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = limited(request, "message-reply", 40, 60 * 60 * 1000);
  if (blocked) return blocked;

  const profile = await getSessionProfile();
  if (!profile || !["admin", "super_admin"].includes(profile.role)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  if (!emailConfigured()) {
    return badRequest("Email delivery is not set up yet. Add RESEND_API_KEY and EMAIL_FROM to the server settings.");
  }

  const { id } = await params;
  const payload = await readJson<{ message?: unknown }>(request, 20_000);
  const body = cleanFormText(payload?.message, true);
  if (body.length < 2 || body.length > 5000) return badRequest("The reply must be 2 to 5000 characters.");

  const doc = await (await messagesCollection()).findOne({ _id: id });
  if (!doc) return NextResponse.json({ success: false, error: "Message not found." }, { status: 404 });

  if (isTestEmail(doc.email)) {
    return badRequest(`${doc.email} is a test address (such as example.com) and cannot receive email. Delete this message.`);
  }

  const result = await sendReply(doc, body, profile.full_name);
  if (!result.sent) {
    return NextResponse.json({ success: false, error: result.error ?? "The email could not be sent." }, { status: 502 });
  }

  revalidatePath("/app", "layout");
  return NextResponse.json({ success: true, sent_at: new Date().toISOString(), by: profile.full_name });
}
