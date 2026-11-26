import type { Content, JSONContent } from "@tiptap/react";
import { parseEditorDocument } from "@/lib/editor-document";

export function parseEditorContent(raw: string): Content {
  const trimmed = raw.trim();

  if (!trimmed) {
    return { type: "doc", content: [{ type: "paragraph" }] };
  }

  if (trimmed.startsWith("{")) return parseEditorDocument(trimmed) ?? { type: "doc", content: [{ type: "paragraph" }] };

  return trimmed;
}

/** True for remote image URLs and for files uploaded through the dashboard. */
export function isHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  return /^https?:\/\//i.test(trimmed) || /^\/uploads\/[\w.-]+$/.test(trimmed);
}

export function serializeEditorJson(doc: JSONContent): string {
  return JSON.stringify(doc);
}
