import { requireAdminProfile } from "@/lib/auth";
import type { Metadata } from "next";
import MessagesManager, { type MessageRow } from "@/components/admin/MessagesManager";
import { emailConfigured } from "@/lib/email";
import { messagesCollection } from "@/lib/messages";
import { getSiteSettings } from "@/lib/site";

export const metadata: Metadata = {
  title: "Messages | Brainstory",
};

export const dynamic = "force-dynamic";

export default async function AppMessagesPage() {
  await requireAdminProfile();
  const settings = await getSiteSettings();
  const from = process.env.EMAIL_FROM ?? "";
  const notices: string[] = [];
  if (!emailConfigured()) {
    notices.push("Email is not set up (RESEND_API_KEY and EMAIL_FROM are missing), so you will not receive an email for new messages and replies cannot be sent.");
  } else if (/@resend\.dev>?\s*$/i.test(from)) {
    notices.push(
      "EMAIL_FROM uses the Resend test address (resend.dev). With it, Resend only delivers email to the owner of your Resend account, so replies to visitors will be refused. Verify your domain in Resend and set EMAIL_FROM to an address on it, for example Brain Story <updates@brainstory.so>.",
    );
  }
  if (!settings.contact_email.trim()) {
    notices.push(
      "No organization email is set (Organization, Contact details). New-message emails currently go to info@brainstory.so. Set the inbox where you want them.",
    );
  }

  const docs = await (await messagesCollection()).find({}).sort({ created_at: -1 }).limit(500).toArray();

  const rows: MessageRow[] = docs.map((doc) => ({
    id: doc._id,
    name: doc.name,
    email: doc.email,
    subject: doc.subject,
    message: doc.message,
    status: doc.status,
    created_at: doc.created_at,
    replies: doc.replies,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-black">Messages</h1>
        <p className="mt-1 text-sm text-slate-500">
          Messages sent through the Contact page. Open one to read it in full and answer by email.
        </p>
      </div>
      {notices.map((notice) => (
        <p
          key={notice}
          className="rounded-xl border border-amber-300/50 bg-amber-100/60 px-4 py-3 text-sm leading-relaxed text-amber-900"
        >
          {notice}
        </p>
      ))}
      <MessagesManager emailReady={emailConfigured()} initial={rows} />
    </div>
  );
}
