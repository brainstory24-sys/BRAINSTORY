import { jwtVerify, SignJWT } from "jose";
import { createHmac } from "node:crypto";

export const SESSION_COOKIE = "brainstory_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

const MIN_SECRET_LENGTH = 32;
const ISSUER = "brainstory";
const AUDIENCE = "brainstory-admin";

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < MIN_SECRET_LENGTH || secret.startsWith("generate-a-long-random-string")) {
    throw new Error(`AUTH_SECRET must be set (${MIN_SECRET_LENGTH}+ random characters) in .env.local`);
  }
  return new TextEncoder().encode(secret);
}

export function credentialVersion(passwordHash: string): string {
  return createHmac("sha256", getSecret()).update("brainstory:credential:").update(passwordHash).digest("base64url");
}

export async function signSession(userId: string, passwordHash: string): Promise<string> {
  return new SignJWT({ credential: credentialVersion(passwordHash) })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(getSecret());
}

export async function verifySession(token: string | undefined): Promise<{ userId: string; credential: string } | null> {
  if (!token) {
    return null;
  }
  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ["HS256"],
      issuer: ISSUER,
      audience: AUDIENCE,
    });
    if (!payload.sub || typeof payload.credential !== "string") return null;
    return { userId: payload.sub, credential: payload.credential };
  } catch {
    return null;
  }
}
