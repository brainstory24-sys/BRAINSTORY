import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { badRequest, limited, readJson } from "@/lib/api-guard";
import { getSessionProfile } from "@/lib/auth";
import { getCollections } from "@/lib/db/mongodb";
import { parseUserFields } from "@/lib/user-validate";
import { assignableRoles } from "@/lib/users";

/** Creates a dashboard account. Only Admins and Super Admins may do this. */
export async function POST(request: Request) {
  const blocked = limited(request, "user-write", 30, 60_000);
  if (blocked) return blocked;

  const actor = await getSessionProfile();
  if (!actor || !["admin", "super_admin"].includes(actor.role)) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const payload = await readJson(request);
  if (!payload) return badRequest();

  const parsed = parseUserFields(payload, false);
  if ("error" in parsed) return badRequest(parsed.error);
  const { full_name, email, username, role, phone, title, password } = parsed.data;
  if (!full_name || !email || !username || !role || !password) return badRequest();

  // An Admin can never hand out a role above their own.
  if (!assignableRoles(actor.role).includes(role)) {
    return NextResponse.json({ success: false, error: "You cannot give this role." }, { status: 403 });
  }

  const { profiles } = await getCollections();
  if (await profiles.findOne({ email }, { projection: { _id: 1 } })) {
    return NextResponse.json({ success: false, error: "An account with this email already exists." }, { status: 409 });
  }
  if (await profiles.findOne({ username }, { projection: { _id: 1 } })) {
    return NextResponse.json({ success: false, error: "This username is taken. Choose another." }, { status: 409 });
  }

  const now = new Date().toISOString();
  const id = randomUUID();
  try {
    await profiles.insertOne({
      _id: id,
      full_name,
      username,
      email,
      password_hash: await bcrypt.hash(password, 12),
      phone: phone ?? null,
      title: title ?? null,
      description: null,
      avatar_url: null,
      role,
      created_at: now,
      updated_at: now,
    });
  } catch (error) {
    // A parallel request may have taken the email or username between the check and the insert.
    if (typeof error === "object" && error && (error as { code?: number }).code === 11000) {
      return NextResponse.json({ success: false, error: "That email or username is already in use." }, { status: 409 });
    }
    throw error;
  }

  revalidatePath("/app/profiles");
  return NextResponse.json({ success: true, id });
}
