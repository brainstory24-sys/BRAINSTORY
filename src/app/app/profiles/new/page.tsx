import type { Metadata } from "next";
import Link from "next/link";
import UserForm from "@/components/admin/UserForm";
import { requireAdminProfile } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Add user | Brainstory",
};

export const dynamic = "force-dynamic";

export default async function NewUserPage() {
  const viewer = await requireAdminProfile();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black">Add user</h1>
          <p className="mt-1 text-sm text-slate-500">Create an account and choose what the person can do.</p>
        </div>
        <Link
          className="inline-flex h-11 items-center gap-2 rounded-md border border-neutral-soft px-5 font-semibold hover:bg-slate-100 transition-colors"
          href="/app/profiles"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          Back to Users
        </Link>
      </div>

      <UserForm viewer={{ id: viewer.id, role: viewer.role }} />
    </div>
  );
}
