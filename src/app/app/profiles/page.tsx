import type { Metadata } from "next";
import Link from "next/link";
import UsersTable from "@/components/admin/UsersTable";
import { requireAdminProfile } from "@/lib/auth";
import { getCollections } from "@/lib/db/mongodb";

export const metadata: Metadata = {
  title: "Users | Brainstory",
};

export const dynamic = "force-dynamic";

export default async function AppProfilesPage() {
  const viewer = await requireAdminProfile();
  const { profiles } = await getCollections();
  const docs = await profiles
    .find({}, { projection: { password_hash: 0 } })
    .sort({ created_at: -1 })
    .toArray();

  const users = docs.map((doc) => ({
    id: doc._id,
    full_name: doc.full_name,
    username: doc.username,
    email: doc.email,
    role: doc.role,
    phone: doc.phone,
    title: doc.title,
    avatar_url: doc.avatar_url,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black">Users</h1>
          <p className="text-sm text-slate-500 mt-1">
            {users.length} {users.length === 1 ? "account" : "accounts"} with their roles.
          </p>
        </div>
        <Link
          className="inline-flex h-11 items-center gap-2 rounded-md bg-accent px-5 font-bold text-white transition-all hover:brightness-105"
          href="/app/profiles/new"
        >
          <span className="material-symbols-outlined text-[20px]">person_add</span>
          Add user
        </Link>
      </div>
      <UsersTable users={users} viewer={{ id: viewer.id, role: viewer.role }} />
    </div>
  );
}
