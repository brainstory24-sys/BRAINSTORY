"use client";

import { useState } from "react";
import { showToast } from "@/lib/toast";
import type { ReportSection } from "@/lib/report";

type Path = (string | number)[];

const HIDDEN = new Set(["id", "type", "image", "href", "links"]);

/** Every editable piece of text inside a value, with the path that leads to it. */
function textFields(value: unknown, path: Path = []): { path: Path; text: string }[] {
  if (typeof value === "string") return [{ path, text: value }];
  if (!value || typeof value !== "object") return [];
  return Object.entries(value).flatMap(([key, child]) =>
    HIDDEN.has(key) ? [] : textFields(child, [...path, Array.isArray(value) ? Number(key) : key]),
  );
}

export default function ReportEditor({ initialSections }: { initialSections: ReportSection[] }) {
  const [sections, setSections] = useState(initialSections);
  const [saving, setSaving] = useState(false);

  function change(path: Path, text: string) {
    setSections((current) => {
      const next = structuredClone(current);
      let target = next as unknown as Record<string | number, unknown>;
      for (const key of path.slice(0, -1)) target = target[key] as Record<string | number, unknown>;
      target[path[path.length - 1]] = text;
      return next;
    });
  }

  async function save() {
    setSaving(true);
    try {
      const response = await fetch("/api/report", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sections }),
      });
      const result = (await response.json()) as { success?: boolean; error?: string };
      if (!result.success) throw new Error(result.error);
      showToast("Report saved.");
    } catch (error) {
      showToast(error instanceof Error && error.message ? error.message : "Could not save the report.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {sections.map((section, sectionIndex) => (
        <details key={section.id} className="rounded-lg border border-neutral-soft p-4 dark:border-slate-700">
          <summary className="cursor-pointer font-bold">{section.title}</summary>
          <div className="mt-4 flex flex-col gap-3">
            {textFields(section, [sectionIndex]).map(({ path, text }) => (
              <textarea
                key={path.join(".")}
                aria-label={`${section.title}: ${path.slice(1).join(" ")}`}
                className="w-full rounded-lg border border-neutral-soft bg-transparent px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 dark:border-slate-700"
                onChange={(event) => change(path, event.target.value)}
                rows={Math.max(1, Math.ceil(text.length / 90))}
                value={text}
              />
            ))}
          </div>
        </details>
      ))}
      <button
        className="sticky bottom-4 h-11 self-start rounded-md bg-accent px-6 text-sm font-bold text-white disabled:opacity-60"
        disabled={saving}
        onClick={save}
        type="button"
      >
        {saving ? "Saving" : "Save changes"}
      </button>
    </div>
  );
}
