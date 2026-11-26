import { requireAdminProfile } from "@/lib/auth";
import type { Metadata } from "next";
import SiteForm from "@/components/admin/SiteForm";
import { getSiteSettings } from "@/lib/site";
import { heroSlides } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Organization | Brainstory",
};

export const dynamic = "force-dynamic";

export default async function AppSitePage() {
  await requireAdminProfile();
  const settings = await getSiteSettings();
  // Show the photos the website uses today, so they can be edited instead of starting from nothing.
  settings.hero_slides = heroSlides(settings).join("\n");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-black">Organization</h1>
        <p className="text-sm text-slate-500 mt-1">
          Profile, leadership, governance and contact details.
        </p>
      </div>
      <SiteForm initial={settings} />
    </div>
  );
}
