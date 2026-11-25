// Client-safe user and role definitions (no database imports).

export type Role = "super_admin" | "admin" | "author";

export const ROLES: Role[] = ["super_admin", "admin", "author"];

export const ROLE_INFO: Record<Role, { label: string; icon: string; summary: string; can: string[] }> = {
  super_admin: {
    label: "Super Admin",
    icon: "shield_person",
    summary: "Full control of the website and of every account.",
    can: [
      "Everything an Admin can do",
      "Create, edit and remove Admin and Super Admin accounts",
    ],
  },
  admin: {
    label: "Admin",
    icon: "admin_panel_settings",
    summary: "Runs the website content and the team.",
    can: [
      "Manage all articles, categories, programs, projects and resources",
      "Edit organization details, partners, team and policies",
      "Create and manage Author and Admin accounts",
    ],
  },
  author: {
    label: "Author",
    icon: "edit_note",
    summary: "Writes articles for the website.",
    can: ["Create and edit their own articles", "Upload images for their articles", "Edit their own profile"],
  },
};

export function isRole(value: unknown): value is Role {
  return typeof value === "string" && (ROLES as string[]).includes(value);
}

/** Roles an account with `actor` role is allowed to give to someone else. */
export function assignableRoles(actor: Role): Role[] {
  if (actor === "super_admin") return ROLES;
  if (actor === "admin") return ["admin", "author"];
  return [];
}

/** Whether `actor` may edit or delete an account that currently has `target` role. */
export function canManageRole(actor: Role, target: Role): boolean {
  return assignableRoles(actor).includes(target);
}

export const USERNAME_PATTERN = /^[a-z0-9_]{3,30}$/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_PASSWORD_LENGTH = 10;
export const MAX_PASSWORD_LENGTH = 72;

/** Username suggestion from an e-mail address, e.g. "Hodan.Ali@x.org" becomes "hodan_ali". */
export function suggestUsername(email: string): string {
  const local = email.split("@")[0]?.toLowerCase().replace(/[^a-z0-9_]/g, "_") ?? "";
  return local.slice(0, 30);
}
