import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import UserForm from "@/components/admin/UserForm";
import { requireAdminProfile } from "@/lib/auth";
import { getCollections } from "@/lib/db/mongodb";
import { canManageRole } from "@/lib/users";

export const metadata: Metadata = {
  title: "Edit user | Brainstory",
};

export const dynamic = "force-dynamic";

type EditUserPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditUserPage({ params }: EditUserPageProps) {
  const { id } = await params;
  const viewer = await requireAdminProfile();

  const { profiles } = await getCollections();
  const doc = await profiles.findOne({ _id: id }, { projection: { password_hash: 0 } });
  // Admins cannot open Super Admin accounts; they would not be able to save changes to them anyway.
  if (!doc || (doc._id !== viewer.id && !canManageRole(viewer.role, doc.role))) {
    notFound();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black">Edit user</h1>
          <p className="mt-1 text-sm text-slate-500">{doc.full_name}</p>
        </div>
        <Link
          className="inline-flex h-11 items-center gap-2 rounded-md border border-neutral-soft px-5 font-semibold hover:bg-slate-100 transition-colors"
          href="/app/profiles"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          Back to Users
        </Link>
      </div>

      <UserForm
        user={{
          id: doc._id,
          full_name: doc.full_name,
          email: doc.email,
          username: doc.username,
          role: doc.role,
          phone: doc.phone,
          title: doc.title,
        }}
        viewer={{ id: viewer.id, role: viewer.role }}
      />
    </div>
  );
}
