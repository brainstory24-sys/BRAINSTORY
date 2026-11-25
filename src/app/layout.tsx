import type { Metadata } from "next";
import "./globals.css";
import { getLang } from "@/lib/i18n";

export const metadata: Metadata = {
  // Set SITE_URL in .env.local to the live domain so links and previews use it.
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: "BSO - Brain Story Organization | Mental Health & Peacebuilding in Somalia",
  description:
    "Brain Story Organization (BSO) is a Somali-led, woman-led non-profit providing mental health and psychosocial support and contributing to grassroots peacebuilding in Somalia.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = await getLang();

  return (
    <html lang={lang} className="light">
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Public+Sans:wght@300;400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="bg-background-light dark:bg-background-dark text-primary dark:text-slate-100 min-h-screen font-display"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
