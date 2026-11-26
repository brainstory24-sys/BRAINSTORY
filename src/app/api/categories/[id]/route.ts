import { revalidatePath } from "next/cache";
import { badRequest, limited, readJson } from "@/lib/api-guard";
import { NextResponse } from "next/server";
import { getSessionProfile } from "@/lib/auth";
import { getCollections } from "@/lib/db/mongodb";

type CategoryPayload = {
  name?: string;
  description?: string | null;
};

async function requireAdmin() {
  const profile = await getSessionProfile();
  return { authorized: Boolean(profile && ["admin", "super_admin"].includes(profile.role)) };
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = limited(request, "api-write", 90, 60_000);
  if (blocked) return blocked;

  const { id } = await params;
  const { authorized } = await requireAdmin();
  if (!authorized) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const payload = await readJson<CategoryPayload>(request);
  if (!payload) return badRequest();
  const name = String(payload.name ?? "").trim();
  const description = payload.description ? String(payload.description).trim() : null;

  if (!name) {
    return NextResponse.json({ success: false, error: "Category name is required." }, { status: 400 });
  }

  if (name.length > 100 || (description?.length ?? 0) > 500) {
    return badRequest("The name or description is too long.");
  }

  const { categories } = await getCollections();
  const duplicate = await categories.findOne({ name, _id: { $ne: id } }, { projection: { _id: 1 } });
  if (duplicate) {
    return NextResponse.json({ success: false, error: "Category already exists" }, { status: 409 });
  }

  await categories.updateOne(
    { _id: id },
    { $set: { name, description, updated_at: new Date().toISOString() } },
  );

  revalidatePath("/app/categories");
  revalidatePath("/app/blogs");
  revalidatePath("/app/dashboard");
  return NextResponse.json({ success: true });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = limited(_request, "api-write", 90, 60_000);
  if (blocked) return blocked;

  const { id } = await params;
  const { authorized } = await requireAdmin();
  if (!authorized) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const { categories, blogs } = await getCollections();
  await categories.deleteOne({ _id: id });
  await blogs.updateMany({ category_id: id }, { $set: { category_id: null } });

  revalidatePath("/app/categories");
  revalidatePath("/app/blogs");
  revalidatePath("/app/dashboard");
  return NextResponse.json({ success: true });
}
