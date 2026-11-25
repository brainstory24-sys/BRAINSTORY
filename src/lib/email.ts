/**
 * Sending e-mail through the Resend HTTP API (no extra package needed).
 * Set RESEND_API_KEY and EMAIL_FROM in .env.local. Without them nothing is sent and the
 * dashboard shows that e-mail delivery is not set up yet.
 */

const API_URL = "https://api.resend.com";
const BATCH_SIZE = 100;

export type OutgoingEmail = {
  to: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
  /** Where answers to this message should go. */
  reply_to?: string;
};

export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.EMAIL_FROM?.trim());
}

/** Escapes text before it is placed inside HTML. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** `error` is the provider's own explanation of the first failure (shown to admins, never to visitors). */
export type SendResult = { sent: number; failed: number; error?: string };

/** Sends messages in batches of 100. Each recipient gets their own message. */
export async function sendEmails(messages: OutgoingEmail[]): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.EMAIL_FROM?.trim();
  if (!apiKey || !from) return { sent: 0, failed: messages.length };

  let sent = 0;
  let failed = 0;
  let error: string | undefined;

  for (let start = 0; start < messages.length; start += BATCH_SIZE) {
    const batch = messages.slice(start, start + BATCH_SIZE);
    try {
      const response = await fetch(`${API_URL}/emails/batch`, {
        method: "POST",
        redirect: "error",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify(
          batch.map((message) => ({
            from,
            to: [message.to],
            subject: message.subject,
            html: message.html,
            text: message.text,
            headers: message.headers,
            reply_to: message.reply_to,
          })),
        ),
        signal: AbortSignal.timeout(20_000),
      });
      if (response.ok) {
        sent += batch.length;
      } else {
        failed += batch.length;
        const body = (await response.json().catch(() => ({}))) as { message?: unknown };
        const reason = typeof body.message === "string" ? body.message.slice(0, 300) : `The provider answered with status ${response.status}.`;
        error ??= reason;
        console.error("E-mail provider rejected a batch:", response.status);
      }
    } catch {
      failed += batch.length;
      error ??= "The email provider could not be reached.";
      console.error("E-mail provider could not be reached");
    }
  }

  return { sent, failed, error };
}

type EmailContent = {
  heading: string;
  paragraphs: string[];
  button?: { label: string; url: string };
  footer: string[];
};

/** Plain, readable e-mail layout with an HTML and a text version. */
export function renderEmail({ heading, paragraphs, button, footer }: EmailContent): { html: string; text: string } {
  const html = `<!doctype html>
<html lang="en"><body style="margin:0;padding:24px;background:#f3f6f5;font-family:Arial,Helvetica,sans-serif;color:#003245;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:8px;padding:32px;">
<tr><td>
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;">${escapeHtml(heading)}</h1>
${paragraphs.map((p) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;">${escapeHtml(p)}</p>`).join("\n")}
${
  button
    ? `<p style="margin:24px 0;"><a href="${escapeHtml(button.url)}" style="display:inline-block;padding:12px 20px;background:#03b180;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:bold;">${escapeHtml(button.label)}</a></p>
<p style="margin:0 0 16px;font-size:13px;color:#566b75;">If the button does not work, copy this address into your browser:<br>${escapeHtml(button.url)}</p>`
    : ""
}
<hr style="border:none;border-top:1px solid #e6ecee;margin:24px 0;">
${footer.map((line) => `<p style="margin:0 0 8px;font-size:13px;line-height:1.5;color:#566b75;">${line}</p>`).join("\n")}
</td></tr></table>
</td></tr></table>
</body></html>`;

  const text = [
    heading,
    "",
    ...paragraphs.flatMap((p) => [p, ""]),
    ...(button ? [`${button.label}: ${button.url}`, ""] : []),
    "--",
    ...footer.map((line) => line.replace(/<[^>]+>/g, "")),
  ].join("\n");

  return { html, text };
}
import "server-only";

