import { NextResponse } from "next/server";
import { badRequest, cleanFormText, limited, readJson } from "@/lib/api-guard";
import { isTestEmail, messagesCollection, newMessageId, notifyNewMessage } from "@/lib/messages";
import { EMAIL_PATTERN } from "@/lib/users";

type Payload = { name?: unknown; email?: unknown; subject?: unknown; message?: unknown; website?: unknown };

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** Public contact form. Stores the message for the dashboard and emails the organization. */
export async function POST(request: Request) {
  const blocked = limited(request, "contact", 6, 60 * 60 * 1000);
  if (blocked) return blocked;

  const payload = await readJson<Payload>(request, 20_000);
  if (!payload) return badRequest();

  // Hidden field that people never see: only bots fill it in. Pretend it worked.
  if (text(payload.website)) return NextResponse.json({ success: true });

  const name = cleanFormText(payload.name);
  const email = text(payload.email).toLowerCase();
  const subject = cleanFormText(payload.subject);
  const message = cleanFormText(payload.message, true);

  if (name.length < 2 || name.length > 100) return badRequest("Please enter your name.");
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return badRequest("Enter a valid email address.");
  if (isTestEmail(email)) return badRequest("Please use your real email address so we can reply.");
  if (subject.length < 3 || subject.length > 150) return badRequest("Please add a short subject.");
  if (message.length < 10 || message.length > 5000) return badRequest("Your message should be 10 to 5000 characters.");

  const doc = {
    _id: newMessageId(),
    name,
    email,
    subject,
    message,
    status: "new" as const,
    created_at: new Date().toISOString(),
    read_at: null,
    replies: [],
  };
  await (await messagesCollection()).insertOne(doc);
  await notifyNewMessage(doc);

  return NextResponse.json({ success: true });
}
