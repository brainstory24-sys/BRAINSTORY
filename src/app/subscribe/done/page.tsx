import type { Metadata } from "next";
import NoticePage from "@/components/NoticePage";
import { getLang } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Subscription | Brain Story Organization",
  robots: { index: false, follow: false },
};

type DonePageProps = {
  searchParams: Promise<{ state?: string }>;
};

const MESSAGES_SO: Record<string, { title: string; body: string }> = {
  confirmed: {
    title: "Waad is-qortay",
    body: "Mahadsanid. Waxaan kuu soo diri doonaa email marka aan daabacno maqaallo iyo war cusub. Email kasta wuxuu leeyahay xiriir iska-qaadis.",
  },
  unsubscribed: {
    title: "Waa laguu joojiyay is-qoridda",
    body: "Mar dambe war-cusbooneysiin kama heli doontid. Waad iska qori kartaa mar kasta boggayaga.",
  },
  invalid: {
    title: "Xiriirkan ma shaqeeyo",
    body: "Xiriirka waa la beddelay ama mar dambe lama isticmaali karo. Fadlan mar kale iska qor boggayaga.",
  },
};

const MESSAGES: Record<string, { title: string; body: string }> = {
  confirmed: {
    title: "You are subscribed",
    body: "Thank you. We will email you when we publish new articles and updates. Every email has an unsubscribe link.",
  },
  unsubscribed: {
    title: "You have been unsubscribed",
    body: "You will not receive any more updates from us. You can subscribe again at any time from the website.",
  },
  invalid: {
    title: "This link is not valid",
    body: "The link has been changed or can no longer be used. Please subscribe again from the website.",
  },
};

export default async function SubscriptionDonePage({ searchParams }: DonePageProps) {
  const { state = "invalid" } = await searchParams;
  const lang = await getLang();
  const messages = lang === "so" ? MESSAGES_SO : MESSAGES;
  const message = messages[state] ?? messages.invalid;

  return (
    <NoticePage title={message.title}>
      <p>{message.body}</p>
    </NoticePage>
  );
}
