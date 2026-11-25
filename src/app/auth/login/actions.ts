"use server";

import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { isProfileRole } from "@/lib/auth";
import { getCollections } from "@/lib/db/mongodb";
import { getClientIp, rateLimit, resetRateLimit } from "@/lib/rate-limit";
import { SESSION_COOKIE, SESSION_MAX_AGE, signSession } from "@/lib/session";

const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS_PER_IP = 20;
const MAX_ATTEMPTS_PER_ACCOUNT = 6;

// A real bcrypt hash to compare against when the e-mail does not exist, so a wrong e-mail and a
// wrong password take the same time and cannot be told apart.
let dummyHash: string | null = null;
function getDummyHash() {
  dummyHash ??= bcrypt.hashSync(randomUUID(), 10);
  return dummyHash;
}

export async function loginAction(formData: FormData): Promise<void> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase().slice(0, 254);
  const password = String(formData.get("password") ?? "").slice(0, 200);

  if (!email || !password) {
    redirect("/auth/login?error=Email+and+password+are+required");
  }

  const ip = getClientIp(await headers());
  const ipKey = `login-ip:${ip}`;
  const accountKey = `login-account:${email}`;
  const ipCheck = rateLimit(ipKey, MAX_ATTEMPTS_PER_IP, LOGIN_WINDOW_MS);
  const accountCheck = rateLimit(accountKey, MAX_ATTEMPTS_PER_ACCOUNT, LOGIN_WINDOW_MS);
  if (!ipCheck.ok || !accountCheck.ok) {
    redirect("/auth/login?error=Too+many+attempts.+Please+wait+15+minutes+and+try+again");
  }

  const { profiles } = await getCollections();
  const profile = await profiles.findOne({ email });
  const valid = await bcrypt.compare(password, profile?.password_hash ?? getDummyHash());

  if (!profile || !valid || !isProfileRole(profile.role)) {
    redirect("/auth/login?error=Invalid+email+or+password");
  }

  resetRateLimit(accountKey);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, await signSession(profile._id, profile.password_hash), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });

  redirect("/app/dashboard");
}

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect("/auth/login?success=Logged+out");
}
