import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { badRequest, limited, readJson } from "@/lib/api-guard";
import { getSessionProfile } from "@/lib/auth";
import { getCollections } from "@/lib/db/mongodb";
import { parseUserFields } from "@/lib/user-validate";
import { assignableRoles, canManageRole } from "@/lib/users";

type RouteContext = { params: Promise<{ id: string }> };

function forbidden(message: string) {
  return NextResponse.json({ success: false, error: message }, { status: 403 });
}

async function lastSuperAdmin(targetId: string): Promise<boolean> {
  const { profiles } = await getCollections();
  return (await profiles.countDocuments({ role: "super_admin", _id: { $ne: targetId } })) === 0;
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const blocked = limited(request, "user-write", 30, 60_000);
  if (blocked) return blocked;

  const { id } = await params;
  const actor = await getSessionProfile();
  if (!actor || !["admin", "super_admin"].includes(actor.role)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const payload = await readJson(request);
  if (!payload) return badRequest();

  const { profiles } = await getCollections();
  const target = await profiles.findOne({ _id: id }, { projection: { password_hash: 0 } });
  if (!target) return NextResponse.json({ success: false, error: "User not found." }, { status: 404 });

  if (!canManageRole(actor.role, target.role)) return forbidden("You cannot manage this account.");

  const parsed = parseUserFields(payload, true);
  if ("error" in parsed) return badRequest(parsed.error);
  const { password, role, email, username, ...rest } = parsed.data;
  const isSelf = actor.id === target._id;

  if (role && role !== target.role) {
    if (isSelf) return forbidden("You cannot change your own role.");
    if (!assignableRoles(actor.role).includes(role)) return forbidden("You cannot give this role.");
    if (target.role === "super_admin" && (await lastSuperAdmin(target._id))) {
      return forbidden("There must always be at least one Super Admin.");
    }
  }
  if (password && isSelf) return badRequest("Change your own password in Settings.");

  if (email && email !== target.email && (await profiles.findOne({ email }, { projection: { _id: 1 } }))) {
    return NextResponse.json({ success: false, error: "An account with this email already exists." }, { status: 409 });
  }
  if (username && username !== target.username && (await profiles.findOne({ username }, { projection: { _id: 1 } }))) {
    return NextResponse.json({ success: false, error: "This username is taken. Choose another." }, { status: 409 });
  }

  const update: Record<string, unknown> = { ...rest, updated_at: new Date().toISOString() };
  if (email) update.email = email;
  if (username) update.username = username;
  if (role) update.role = role;
  if (password) update.password_hash = await bcrypt.hash(password, 12);

  await profiles.updateOne({ _id: id }, { $set: update });

  revalidatePath("/app/profiles");
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const blocked = limited(request, "user-write", 30, 60_000);
  if (blocked) return blocked;

  const { id } = await params;
  const actor = await getSessionProfile();
  if (!actor || !["admin", "super_admin"].includes(actor.role)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }
  if (actor.id === id) return forbidden("You cannot delete your own account.");

  const { profiles, blogs } = await getCollections();
  const target = await profiles.findOne({ _id: id }, { projection: { role: 1 } });
  if (!target) return NextResponse.json({ success: false, error: "User not found." }, { status: 404 });
  if (!canManageRole(actor.role, target.role)) return forbidden("You cannot manage this account.");
  if (target.role === "super_admin" && (await lastSuperAdmin(id))) {
    return forbidden("There must always be at least one Super Admin.");
  }

  await profiles.deleteOne({ _id: id });
  // Their articles stay on the website and simply show no author.
  await blogs.updateMany({ author_id: id }, { $set: { author_id: null } });

  revalidatePath("/app/profiles");
  revalidatePath("/app/blogs");
  return NextResponse.json({ success: true });
}
