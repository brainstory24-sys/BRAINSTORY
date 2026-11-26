import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { badRequest, limited, readJson } from "@/lib/api-guard";
import { getSessionProfile } from "@/lib/auth";
import { messagesCollection } from "@/lib/messages";

async function isAdmin() {
  const profile = await getSessionProfile();
  return Boolean(profile && ["admin", "super_admin"].includes(profile.role));
}

/** Marks a message as read or unread. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = limited(request, "api-write", 120, 60_000);
  if (blocked) return blocked;
  if (!(await isAdmin())) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const payload = await readJson<{ read?: unknown }>(request, 1_000);
  if (!payload || typeof payload.read !== "boolean") return badRequest();

  const collection = await messagesCollection();
  const existing = await collection.findOne({ _id: id });
  if (!existing) return NextResponse.json({ success: false, error: "Message not found." }, { status: 404 });

  if (payload.read) {
    await collection.updateOne(
      { _id: id },
      {
        $set: {
          read_at: existing.read_at ?? new Date().toISOString(),
          status: existing.replies.length > 0 ? "replied" : "read",
        },
      },
    );
  } else {
    await collection.updateOne({ _id: id }, { $set: { status: "new", read_at: null } });
  }

  revalidatePath("/app", "layout");
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const blocked = limited(request, "api-write", 120, 60_000);
  if (blocked) return blocked;
  if (!(await isAdmin())) return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await (await messagesCollection()).deleteOne({ _id: id });

  revalidatePath("/app", "layout");
  return NextResponse.json({ success: true });
}
