import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db/mongodb";
import { emailConfigured, escapeHtml, renderEmail, sendEmails } from "@/lib/email";
import { getContact, getSiteSettings } from "@/lib/site";

export type MessageStatus = "new" | "read" | "replied";

export type MessageReply = {
  body: string;
  sent_at: string;
  by: string;
};

/** A message sent through the website's contact form. */
export type MessageDoc = {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  created_at: string;
  read_at: string | null;
  replies: MessageReply[];
};

/** Addresses on reserved test domains (example.com and similar) can never receive email. */
export function isTestEmail(email: string): boolean {
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  return (
    ["example.com", "example.org", "example.net", "test.com"].includes(domain) ||
    /\.(test|example|invalid|localhost|local)$/.test(domain)
  );
}

export async function messagesCollection() {
  const db = await getDb();
  return db.collection<MessageDoc>("messages");
}

export function newMessageId(): string {
  return randomUUID();
}

export async function countNewMessages(): Promise<number> {
  try {
    return await (await messagesCollection()).countDocuments({ status: "new" });
  } catch {
    return 0;
  }
}

function siteUrl(): string {
  return (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

/** Emails the organization when someone writes through the contact form. Never throws. */
export async function notifyNewMessage(doc: MessageDoc): Promise<void> {
  try {
    if (!emailConfigured()) return;
    const contact = getContact(await getSiteSettings(), "en");
    const { html, text } = renderEmail({
      heading: `New message from ${doc.name}`,
      paragraphs: [`Subject: ${doc.subject}`, doc.message, `From: ${doc.name} <${doc.email}>`],
      button: { label: "Open in the dashboard", url: `${siteUrl()}/app/messages` },
      footer: ["You can reply to this email to answer the sender directly, or reply from the dashboard."],
    });
    await sendEmails([
      { to: contact.email, subject: `New message: ${doc.subject}`, html, text, reply_to: doc.email },
    ]);
  } catch (error) {
    console.error("Could not email the new message notification:", error instanceof Error ? error.message : "unknown error");
  }
}

/** Sends a written answer to the person who wrote, and keeps a copy with the message. */
export async function sendReply(
  doc: MessageDoc,
  body: string,
  by: string,
): Promise<{ sent: boolean; error?: string }> {
  if (!emailConfigured()) return { sent: false, error: "Email delivery is not set up yet." };

  const contact = getContact(await getSiteSettings(), "en");
  const paragraphs = body
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
  const quoted = doc.message.length > 600 ? `${doc.message.slice(0, 600)}...` : doc.message;

  const { html, text } = renderEmail({
    heading: `Hello ${doc.name}`,
    paragraphs,
    footer: [
      `Brain Story Organization, ${escapeHtml(contact.address)}`,
      `<em>Your message (${escapeHtml(doc.subject)}):</em><br>${escapeHtml(quoted).replace(/\n/g, "<br>")}`,
    ],
  });

  const result = await sendEmails([
    {
      to: doc.email,
      subject: doc.subject.toLowerCase().startsWith("re:") ? doc.subject : `Re: ${doc.subject}`,
      html,
      text: `${text}\n\nYour message (${doc.subject}):\n${quoted}`,
      reply_to: contact.email,
    },
  ]);
  if (result.sent !== 1) return { sent: false, error: result.error ?? "The email could not be sent." };

  const reply: MessageReply = { body, sent_at: new Date().toISOString(), by };
  await (await messagesCollection()).updateOne(
    { _id: doc._id },
    { $set: { status: "replied", read_at: doc.read_at ?? reply.sent_at }, $push: { replies: reply } },
  );
  return { sent: true };
}
