"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { requireAuthorOrAdminProfile } from "@/lib/auth";
import { getCollections } from "@/lib/db/mongodb";
import { rateLimit } from "@/lib/rate-limit";
import { isValidImageUrl } from "@/lib/images";
import { SESSION_COOKIE } from "@/lib/session";

export async function updateProfileAction(formData: FormData): Promise<void> {
  const profile = await requireAuthorOrAdminProfile();
  const fullName = String(formData.get("full_name") ?? "").trim().slice(0, 100);
  const phone = String(formData.get("phone") ?? "").trim().slice(0, 40);
  const title = String(formData.get("title") ?? "").trim().slice(0, 100);
  const avatar = String(formData.get("avatar_url") ?? "").trim();

  if (!fullName) {
    redirect("/app/settings?error=Full+name+is+required");
  }

  if (avatar && !isValidImageUrl(avatar)) {
    redirect("/app/settings?error=Profile+photo+must+be+an+uploaded+image");
  }

  const { profiles } = await getCollections();
  await profiles.updateOne(
    { _id: profile.id },
    {
      $set: {
        avatar_url: avatar || null,
        full_name: fullName,
        phone: phone || null,
        title: title || null,
        updated_at: new Date().toISOString(),
      },
    },
  );

  revalidatePath("/app", "layout");
  redirect("/app/settings?success=Profile+updated");
}

export async function changePasswordAction(formData: FormData): Promise<void> {
  const profile = await requireAuthorOrAdminProfile();
  const current = String(formData.get("current_password") ?? "").slice(0, 200);
  const next = String(formData.get("new_password") ?? "");
  const confirm = String(formData.get("confirm_password") ?? "");

  // Stops someone with a stolen session from guessing the current password.
  if (!rateLimit(`password-change:${profile.id}`, 5, 15 * 60 * 1000).ok) {
    redirect("/app/settings?error=Too+many+attempts.+Please+wait+15+minutes");
  }

  if (next.length < 10) {
    redirect("/app/settings?error=New+password+must+be+at+least+10+characters");
  }
  if (Buffer.byteLength(next, "utf8") > 72) {
    redirect("/app/settings?error=New+password+must+be+at+most+72+bytes");
  }
  if (next === current) {
    redirect("/app/settings?error=Choose+a+password+different+from+the+current+one");
  }
  if (next !== confirm) {
    redirect("/app/settings?error=Passwords+do+not+match");
  }

  const { profiles } = await getCollections();
  const doc = await profiles.findOne({ _id: profile.id });
  if (!doc || !(await bcrypt.compare(current, doc.password_hash))) {
    redirect("/app/settings?error=Current+password+is+incorrect");
  }

  const update = await profiles.updateOne(
    { _id: profile.id, password_hash: doc.password_hash },
    { $set: { password_hash: await bcrypt.hash(next, 12), updated_at: new Date().toISOString() } },
  );
  if (update.matchedCount !== 1) {
    redirect("/auth/login?error=Please+sign+in+again");
  }

  (await cookies()).delete(SESSION_COOKIE);
  redirect("/auth/login?success=Password+changed.+Please+sign+in+again");
}
