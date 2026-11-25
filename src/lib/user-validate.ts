import {
  EMAIL_PATTERN,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  USERNAME_PATTERN,
  isRole,
  suggestUsername,
  type Role,
} from "@/lib/users";

type Payload = Record<string, unknown>;

export type UserFields = {
  full_name?: string;
  email?: string;
  username?: string;
  role?: Role;
  phone?: string | null;
  title?: string | null;
  password?: string;
};

export type UserParseResult = { data: UserFields } | { error: string };

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/**
 * Validates the user form. With `partial`, only fields present in the payload are checked
 * (used when editing). Creating requires name, email, role and password.
 */
export function parseUserFields(payload: Payload, partial: boolean): UserParseResult {
  const data: UserFields = {};
  const has = (key: string) => !partial || key in payload;

  if (has("full_name")) {
    const name = text(payload.full_name);
    if (name.length < 2 || name.length > 100) return { error: "Full name must be 2 to 100 characters." };
    data.full_name = name;
  }

  if (has("email")) {
    const email = text(payload.email).toLowerCase();
    if (email.length > 254 || !EMAIL_PATTERN.test(email)) return { error: "Enter a valid email address." };
    data.email = email;
  }

  if (has("username")) {
    const username = (text(payload.username) || suggestUsername(data.email ?? text(payload.email))).toLowerCase();
    if (!USERNAME_PATTERN.test(username)) {
      return { error: "Username must be 3 to 30 characters: lowercase letters, numbers and underscores." };
    }
    data.username = username;
  }

  if (has("role")) {
    if (!isRole(payload.role)) return { error: "Choose a role." };
    data.role = payload.role;
  }

  if (has("phone")) {
    const phone = text(payload.phone);
    if (phone.length > 40) return { error: "Phone number is too long." };
    data.phone = phone || null;
  }

  if (has("title")) {
    const title = text(payload.title);
    if (title.length > 100) return { error: "Job title is too long." };
    data.title = title || null;
  }

  const password = typeof payload.password === "string" ? payload.password : "";
  if (!partial || password) {
    if (password.length < MIN_PASSWORD_LENGTH) {
      return { error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` };
    }
    if (Buffer.byteLength(password, "utf8") > MAX_PASSWORD_LENGTH) return { error: "Password must be at most 72 bytes." };
    data.password = password;
  }

  return { data };
}
