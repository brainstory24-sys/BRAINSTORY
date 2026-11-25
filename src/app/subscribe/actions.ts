"use server";

import { redirect } from "next/navigation";
import { subscribersCollection, verifyToken } from "@/lib/subscribers";

export async function confirmSubscriptionAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const token = String(formData.get("t") ?? "");
  if (!verifyToken("confirm", id, token)) redirect("/subscribe/done?state=invalid");

  const collection = await subscribersCollection();
  const subscriber = await collection.findOne({ _id: id });
  if (!subscriber || subscriber.status === "unsubscribed") redirect("/subscribe/done?state=invalid");

  if (subscriber.status === "pending") {
    await collection.updateOne(
      { _id: id },
      { $set: { status: "active", confirmed_at: new Date().toISOString(), unsubscribed_at: null } },
    );
  }
  redirect("/subscribe/done?state=confirmed");
}

export async function unsubscribeAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const token = String(formData.get("t") ?? "");
  if (!verifyToken("unsubscribe", id, token)) redirect("/subscribe/done?state=invalid");

  const collection = await subscribersCollection();
  await collection.updateOne({ _id: id }, { $set: { status: "unsubscribed", unsubscribed_at: new Date().toISOString() } });
  redirect("/subscribe/done?state=unsubscribed");
}
