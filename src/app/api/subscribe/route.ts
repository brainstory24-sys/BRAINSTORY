import { NextResponse } from "next/server";
import { badRequest, limited, readJson } from "@/lib/api-guard";
import { emailConfigured } from "@/lib/email";
import { rateLimit } from "@/lib/rate-limit";
import {
  newSubscriberId,
  normalizeEmail,
  sendConfirmationEmail,
  subscribersCollection,
} from "@/lib/subscribers";

type Payload = { email?: unknown; website?: unknown };

/** Public sign-up. Always answers the same way, so nobody can find out who is already subscribed. */
export async function POST(request: Request) {
  const blocked = limited(request, "subscribe", 8, 60 * 60 * 1000);
  if (blocked) return blocked;

  const payload = await readJson<Payload>(request, 5_000);
  if (!payload) return badRequest();

  const message = emailConfigured()
    ? "Almost done. Check your email and confirm your subscription."
    : "Thank you. Your email address has been saved.";

  // Hidden field that people never see: only bots fill it in. Pretend it worked.
  if (typeof payload.website === "string" && payload.website.trim()) {
    return NextResponse.json({ success: true, message });
  }

  const email = normalizeEmail(payload.email);
  if (!email) return badRequest("Please enter a valid email address.");

  // At most three attempts per address per hour, so the form cannot be used to flood someone's inbox.
  if (!rateLimit(`subscribe-email:${email}`, 3, 60 * 60 * 1000).ok) {
    return NextResponse.json({ success: true, message });
  }

  const collection = await subscribersCollection();
  const existing = await collection.findOne({ email });
  const now = new Date().toISOString();

  if (!existing) {
    const subscriber = {
      _id: newSubscriberId(),
      email,
      status: "pending" as const,
      created_at: now,
      confirmed_at: null,
      unsubscribed_at: null,
    };
    try {
      await collection.insertOne(subscriber);
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error;
      return NextResponse.json({ success: true, message });
    }
    await sendConfirmationEmail(subscriber);
  } else if (existing.status === "pending") {
    await sendConfirmationEmail(existing);
  } else if (existing.status === "unsubscribed") {
    // Someone who left and asks to come back must confirm again.
    await collection.updateOne({ _id: existing._id }, { $set: { status: "pending", unsubscribed_at: null } });
    await sendConfirmationEmail(existing);
  }

  return NextResponse.json({ success: true, message });
}
