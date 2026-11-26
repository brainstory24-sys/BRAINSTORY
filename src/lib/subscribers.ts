import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { escapeHtml, emailConfigured, renderEmail, sendEmails, type OutgoingEmail } from "@/lib/email";
import { getCollections, getDb } from "@/lib/db/mongodb";
import { getContact, getSiteSettings } from "@/lib/site";
import { EMAIL_PATTERN } from "@/lib/users";

export type SubscriberStatus = "pending" | "active" | "unsubscribed";

export type SubscriberDoc = {
  _id: string;
  email: string;
  status: SubscriberStatus;
  created_at: string;
  confirmed_at: string | null;
  unsubscribed_at: string | null;
};

export function normalizeEmail(value: unknown): string | null {
  const email = typeof value === "string" ? value.trim().toLowerCase() : "";
  return email.length <= 254 && EMAIL_PATTERN.test(email) ? email : null;
}

export function siteUrl(): string {
  return (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

let indexReady = false;
export async function subscribersCollection() {
  const db = await getDb();
  const collection = db.collection<SubscriberDoc>("subscribers");
  if (!indexReady) {
    await collection.createIndex({ email: 1 }, { unique: true });
    indexReady = true;
  }
  return collection;
}

// ---- Signed links. No token is stored: it is recomputed from the subscriber id and AUTH_SECRET. ----

type TokenKind = "confirm" | "unsubscribe";

function tokenFor(kind: TokenKind, id: string): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return createHmac("sha256", secret).update(`${kind}:${id}`).digest("base64url");
}

export function verifyToken(kind: TokenKind, id: string, token: string): boolean {
  if (!id || !token) return false;
  const expected = Buffer.from(tokenFor(kind, id));
  const given = Buffer.from(token);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function confirmUrl(id: string): string {
  return `${siteUrl()}/subscribe/confirm?id=${encodeURIComponent(id)}&t=${tokenFor("confirm", id)}`;
}

export function unsubscribeUrl(id: string): string {
  return `${siteUrl()}/unsubscribe?id=${encodeURIComponent(id)}&t=${tokenFor("unsubscribe", id)}`;
}

// ---- Messages ----

async function orgFooter(): Promise<string> {
  const contact = getContact(await getSiteSettings(), "en");
  return `Brain Story Organization, ${escapeHtml(contact.address)}`;
}

export async function sendConfirmationEmail(
  subscriber: Pick<SubscriberDoc, "_id" | "email">,
): Promise<{ sent: boolean; error?: string }> {
  if (!emailConfigured()) return { sent: false, error: "Email delivery is not set up yet." };
  const url = confirmUrl(subscriber._id);
  const { html, text } = renderEmail({
    heading: "Confirm your subscription",
    paragraphs: [
      "Thank you for your interest in Brain Story Organization. Please confirm that you want to receive updates about our work around Somalia.",
      "If you did not ask for this, you can ignore this email and nothing will happen.",
    ],
    button: { label: "Confirm subscription", url },
    footer: [await orgFooter()],
  });
  const result = await sendEmails([{ to: subscriber.email, subject: "Confirm your subscription", html, text }]);
  return { sent: result.sent === 1, error: result.error };
}

type UpdateContent = {
  subject: string;
  heading: string;
  paragraphs: string[];
  button?: { label: string; url: string };
};

/** Sends one update to every confirmed subscriber, each with their own unsubscribe link. */
export async function sendUpdateToSubscribers(
  content: UpdateContent,
): Promise<{ total: number; sent: number; failed: number; error?: string }> {
  const collection = await subscribersCollection();
  const active = await collection.find({ status: "active" }).toArray();
  if (!emailConfigured() || active.length === 0) return { total: active.length, sent: 0, failed: 0 };

  const footerOrg = await orgFooter();
  const messages: OutgoingEmail[] = active.map((subscriber) => {
    const unsubscribe = unsubscribeUrl(subscriber._id);
    const { html, text } = renderEmail({
      heading: content.heading,
      paragraphs: content.paragraphs,
      button: content.button,
      footer: [
        footerOrg,
        `You receive this because you subscribed to updates. <a href="${escapeHtml(unsubscribe)}" style="color:#566b75;">Unsubscribe</a>`,
      ],
    });
    return {
      to: subscriber.email,
      subject: content.subject,
      html,
      text: `${text}\nUnsubscribe: ${unsubscribe}`,
      headers: { "List-Unsubscribe": `<${unsubscribe}>` },
    };
  });

  const result = await sendEmails(messages);
  return { total: active.length, ...result };
}

/**
 * Emails subscribers when an article is published, once per article.
 * Does nothing when e-mail is not configured or automatic e-mails are switched off.
 */
export async function notifySubscribersOfArticle(blogId: string): Promise<void> {
  try {
    if (!emailConfigured()) return;
    const settings = await getSiteSettings();
    if (settings.auto_email_articles === "no") return;

    const { blogs } = await getCollections();
    // Claim the article first so two quick saves can never send it twice.
    const claimed = await blogs.findOneAndUpdate(
      { _id: blogId, status: "published", $or: [{ notified_at: { $exists: false } }, { notified_at: null }] },
      { $set: { notified_at: new Date().toISOString() } },
    );
    if (!claimed) return;

    await sendUpdateToSubscribers({
      subject: claimed.title,
      heading: claimed.title,
      paragraphs: [claimed.small_description],
      button: { label: "Read the article", url: `${siteUrl()}/articles/${claimed.slug}` },
    });
  } catch (error) {
    console.error("Could not email subscribers about an article:", error instanceof Error ? error.message : "unknown error");
  }
}

export function newSubscriberId(): string {
  return randomUUID();
}
