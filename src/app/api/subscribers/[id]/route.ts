import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { badRequest, limited, readJson } from "@/lib/api-guard";
import { getSessionProfile } from "@/lib/auth";
import { emailConfigured } from "@/lib/email";
import { sendConfirmationEmail, subscribersCollection } from "@/lib/subscribers";

type RouteContext = { params: Promise<{ id: string }> };

async function requireAdmin() {
  const profile = await getSessionProfile();
  return Boolean(profile && ["admin", "super_admin"].includes(profile.role));
}

/** Sends the confirmation email again to someone who has not confirmed yet. */
export async function PATCH(request: Request, { params }: RouteContext) {
  const blocked = limited(request, "subscribers-write", 60, 60_000);
  if (blocked) return blocked;
  if (!(await requireAdmin())) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const payload = await readJson<{ action?: unknown }>(request, 1_000);
  if (!payload || payload.action !== "resend") return badRequest();
  if (!emailConfigured()) return badRequest("Email delivery is not set up yet.");

  const { id } = await params;
  const collection = await subscribersCollection();
  const subscriber = await collection.findOne({ _id: id });
  if (!subscriber) return NextResponse.json({ success: false, error: "Subscriber not found." }, { status: 404 });
  if (subscriber.status !== "pending") return badRequest("Only people who have not confirmed yet can be sent a confirmation.");

  const result = await sendConfirmationEmail(subscriber);
  if (!result.sent) {
    return NextResponse.json(
      { success: false, error: `The email could not be sent. ${result.error ?? ""}`.trim() },
      { status: 502 },
    );
  }
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const blocked = limited(request, "subscribers-write", 60, 60_000);
  if (blocked) return blocked;
  if (!(await requireAdmin())) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const collection = await subscribersCollection();
  await collection.deleteOne({ _id: id });

  revalidatePath("/app/subscribers");
  return NextResponse.json({ success: true });
}
