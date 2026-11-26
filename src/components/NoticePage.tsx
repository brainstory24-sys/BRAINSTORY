import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

type NoticePageProps = {
  title: string;
  children: React.ReactNode;
};

/** Small centered page for confirmations such as "subscription confirmed". */
export default function NoticePage({ title, children }: NoticePageProps) {
  return (
    <main className="flex min-h-screen flex-col bg-white text-primary dark:bg-background-dark dark:text-slate-100">
      <Header />
      <section className="w-full flex-1 bg-[#f3f6f5] px-4 py-20 dark:bg-background-dark sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[560px] rounded-xl bg-white p-8 dark:bg-slate-800 md:p-10">
          <h1 className="text-3xl font-extrabold leading-tight">{title}</h1>
          <div className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">{children}</div>
          <Link className="mt-8 inline-block text-sm font-bold text-accent hover:underline" href="/">
            Back to the website
          </Link>
        </div>
      </section>
      <Footer />
    </main>
  );
}
