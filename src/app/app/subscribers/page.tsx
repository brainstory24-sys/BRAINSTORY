import { requireAdminProfile } from "@/lib/auth";
import type { Metadata } from "next";
import SubscribersManager, { type SubscriberRow } from "@/components/admin/SubscribersManager";
import { emailConfigured } from "@/lib/email";
import { subscribersCollection } from "@/lib/subscribers";

export const metadata: Metadata = {
  title: "Subscribers | Brainstory",
};

export const dynamic = "force-dynamic";

export default async function AppSubscribersPage() {
  await requireAdminProfile();
  const collection = await subscribersCollection();
  const docs = await collection.find({}).sort({ created_at: -1 }).limit(2000).toArray();

  const rows: SubscriberRow[] = docs.map((doc) => ({
    id: doc._id,
    email: doc.email,
    status: doc.status,
    created_at: doc.created_at,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-black">Subscribers</h1>
        <p className="mt-1 text-sm text-slate-500">
          People who asked to receive updates by email. Only people who confirmed their address receive emails.
        </p>
      </div>
      <SubscribersManager emailReady={emailConfigured()} initialRows={rows} />
    </div>
  );
}
