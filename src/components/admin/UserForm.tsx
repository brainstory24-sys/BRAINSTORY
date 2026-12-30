"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { showToast } from "@/lib/toast";
import { useDeleteConfirmation } from "@/components/admin/DeleteConfirmDialog";
import {
  MIN_PASSWORD_LENGTH,
  ROLES,
  ROLE_INFO,
  assignableRoles,
  suggestUsername,
  type Role,
} from "@/lib/users";

type EditableUser = {
  id: string;
  full_name: string;
  email: string;
  username: string;
  role: Role;
  phone: string | null;
  title: string | null;
};

type UserFormProps = {
  viewer: { id: string; role: Role };
  /** Present when editing an existing account. */
  user?: EditableUser;
};

const inputClass =
  "h-12 w-full rounded-md border border-neutral-soft dark:border-slate-700 bg-transparent px-4 focus:outline-none focus:ring-2 focus:ring-accent/50";

const PASSWORD_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";

/** Random password from the browser's secure generator (rejection sampling, so every character is equally likely). */
function generatePassword(length = 16): string {
  const limit = Math.floor(2 ** 32 / PASSWORD_CHARS.length) * PASSWORD_CHARS.length;
  let output = "";
  while (output.length < length) {
    const [value] = crypto.getRandomValues(new Uint32Array(1));
    if (value < limit) output += PASSWORD_CHARS[value % PASSWORD_CHARS.length];
  }
  return output;
}

export default function UserForm({ viewer, user }: UserFormProps) {
  const { confirmDelete, deleteConfirmDialog } = useDeleteConfirmation();
  const router = useRouter();
  const editing = Boolean(user);
  const isSelf = user?.id === viewer.id;
  const allowedRoles = assignableRoles(viewer.role);

  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [username, setUsername] = useState(user?.username ?? "");
  const [usernameEdited, setUsernameEdited] = useState(editing);
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [title, setTitle] = useState(user?.title ?? "");
  const [role, setRole] = useState<Role>(user?.role ?? "author");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function changeEmail(value: string) {
    setEmail(value);
    if (!usernameEdited) setUsername(suggestUsername(value));
  }

  function fillGeneratedPassword() {
    setPassword(generatePassword());
    setShowPassword(true);
  }

  async function copyPassword() {
    try {
      await navigator.clipboard.writeText(password);
      showToast("Password copied", "success");
    } catch {
      showToast("Could not copy. Select the password and copy it manually.", "error");
    }
  }

  async function send(url: string, method: string, body?: unknown): Promise<boolean> {
    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      const result = (await response.json()) as { success?: boolean; error?: string };
      if (!response.ok || !result.success) {
        const message = result.error ?? "Something went wrong.";
        setError(message);
        showToast(message, "error");
        return false;
      }
      return true;
    } catch {
      setError("Unexpected error. Please try again.");
      return false;
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!editing && password.length < MIN_PASSWORD_LENGTH) {
      setError(`Password must be at least ${MIN_PASSWORD_LENGTH} characters. Use Generate for a strong one.`);
      return;
    }

    setBusy(true);
    const payload: Record<string, unknown> = {
      full_name: fullName,
      email,
      username,
      phone,
      title,
      role,
    };
    if (password) payload.password = password;

    const ok = editing
      ? await send(`/api/users/${user!.id}`, "PATCH", payload)
      : await send("/api/users", "POST", payload);
    setBusy(false);

    if (ok) {
      showToast(editing ? "User updated" : "User created", "success");
      router.push("/app/profiles");
      router.refresh();
    }
  }

  async function handleDelete() {
    if (!user) return;
    if (!(await confirmDelete({ itemName: user.full_name, detail: "Their articles will stay on the website without an author." }))) return;
    setBusy(true);
    const ok = await send(`/api/users/${user.id}`, "DELETE");
    setBusy(false);
    if (ok) {
      showToast("User deleted", "success");
      router.push("/app/profiles");
      router.refresh();
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      <form
        className="flex flex-col gap-8 rounded-xl border border-neutral-soft bg-white p-6 shadow-sm dark:border-slate-800 md:p-8 xl:col-span-2"
        onSubmit={handleSubmit}
      >
        {error ? (
          <p className="rounded-md border border-rose-300/50 bg-rose-100/60 px-4 py-3 text-sm text-rose-800" role="alert">
            {error}
          </p>
        ) : null}

        <fieldset className="flex flex-col gap-5">
          <legend className="mb-1 text-lg font-extrabold">Account details</legend>

          <div className="grid gap-5 md:grid-cols-2">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold">Full name *</span>
              <input
                autoComplete="off"
                className={inputClass}
                maxLength={100}
                onChange={(event) => setFullName(event.target.value)}
                required
                value={fullName}
              />
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold">Job title</span>
              <input
                className={inputClass}
                maxLength={100}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Program officer"
                value={title}
              />
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold">Email address *</span>
              <input
                autoComplete="off"
                className={inputClass}
                maxLength={254}
                onChange={(event) => changeEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
              <span className="text-xs text-slate-500">They sign in with this email.</span>
            </label>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold">Username *</span>
              <input
                autoComplete="off"
                className={inputClass}
                maxLength={30}
                onChange={(event) => {
                  setUsername(event.target.value.toLowerCase());
                  setUsernameEdited(true);
                }}
                required
                value={username}
              />
              <span className="text-xs text-slate-500">Lowercase letters, numbers and underscores.</span>
            </label>
            <label className="flex flex-col gap-2 md:col-span-2 md:max-w-[calc(50%-0.625rem)]">
              <span className="text-sm font-semibold">Phone</span>
              <input
                className={inputClass}
                maxLength={40}
                onChange={(event) => setPhone(event.target.value)}
                placeholder="+252 ..."
                value={phone}
              />
            </label>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-1 text-lg font-extrabold">Role</legend>
          <div className="grid gap-3 md:grid-cols-3">
            {ROLES.map((value) => {
              const info = ROLE_INFO[value];
              const allowed = allowedRoles.includes(value) && !isSelf;
              const selected = role === value;
              return (
                <label
                  key={value}
                  className={`relative flex flex-col gap-2 rounded-lg border-2 p-4 transition-colors ${
                    selected ? "border-accent bg-accent/5" : "border-neutral-soft dark:border-slate-700"
                  } ${allowed ? "cursor-pointer hover:border-accent/60" : "cursor-not-allowed opacity-50"}`}
                >
                  <input
                    checked={selected}
                    className="sr-only"
                    disabled={!allowed && !selected}
                    name="role"
                    onChange={() => allowed && setRole(value)}
                    type="radio"
                    value={value}
                  />
                  <span className="flex items-center justify-between">
                    <span className="material-symbols-outlined text-accent">{info.icon}</span>
                    {selected ? <span className="material-symbols-outlined text-accent">check_circle</span> : null}
                  </span>
                  <span className="font-bold">{info.label}</span>
                  <span className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">{info.summary}</span>
                  {!allowed && !isSelf ? (
                    <span className="text-[11px] font-semibold text-slate-500">Only a Super Admin can give this role</span>
                  ) : null}
                </label>
              );
            })}
          </div>
          {isSelf ? <p className="text-xs text-slate-500">You cannot change your own role.</p> : null}
        </fieldset>

        {!isSelf ? (
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-1 text-lg font-extrabold">{editing ? "Reset password" : "Password"}</legend>
            <label className="flex flex-col gap-2">
              <span className="text-sm font-semibold">
                {editing ? "New password (leave empty to keep the current one)" : "Password *"}
              </span>
              <div className="flex gap-2">
                <input
                  autoComplete="new-password"
                  className={inputClass}
                  maxLength={200}
                  onChange={(event) => setPassword(event.target.value)}
                  type={showPassword ? "text" : "password"}
                  value={password}
                />
                <button
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="h-12 shrink-0 rounded-md border border-neutral-soft px-3 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                  onClick={() => setShowPassword((prev) => !prev)}
                  type="button"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <button
                className="h-10 rounded-md border border-neutral-soft px-4 text-sm font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                onClick={fillGeneratedPassword}
                type="button"
              >
                Generate strong password
              </button>
              <button
                className="h-10 rounded-md border border-neutral-soft px-4 text-sm font-semibold hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:hover:bg-slate-800"
                disabled={!password}
                onClick={copyPassword}
                type="button"
              >
                Copy
              </button>
              <span className="text-xs text-slate-500">
                At least {MIN_PASSWORD_LENGTH} characters. Share it privately; they can change it in Settings.
              </span>
            </div>
          </fieldset>
        ) : null}

        <div className="flex flex-wrap items-center gap-3 border-t border-neutral-soft pt-6 dark:border-slate-800">
          <button
            className="h-11 rounded-md bg-accent px-6 font-bold text-white transition-all hover:brightness-105 disabled:opacity-70"
            disabled={busy}
            type="submit"
          >
            {busy ? "Saving..." : editing ? "Save changes" : "Create user"}
          </button>
          <Link
            className="inline-flex h-11 items-center rounded-md border border-neutral-soft px-5 font-semibold hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            href="/app/profiles"
          >
            Cancel
          </Link>
          {editing && !isSelf ? (
            <button
              className="ml-auto h-11 rounded-md border border-rose-300 px-5 font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
              disabled={busy}
              onClick={handleDelete}
              type="button"
            >
              Delete user
            </button>
          ) : null}
        </div>
      </form>

      <aside className="self-start rounded-xl border border-neutral-soft bg-white p-6 shadow-sm dark:border-slate-800 xl:sticky xl:top-24">
        <h2 className="text-lg font-extrabold">What each role can do</h2>
        <div className="mt-4 flex flex-col gap-5">
          {ROLES.map((value) => (
            <div key={value} className={role === value ? "" : "opacity-70"}>
              <p className="flex items-center gap-2 font-bold">
                <span className="material-symbols-outlined text-[20px] text-accent">{ROLE_INFO[value].icon}</span>
                {ROLE_INFO[value].label}
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-6 text-sm text-slate-600 dark:text-slate-300">
                {ROLE_INFO[value].can.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </aside>
      {deleteConfirmDialog}
    </div>
  );
}
