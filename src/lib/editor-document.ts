import type { JSONContent } from "@tiptap/core";

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function parseEditorDocument(raw: string): JSONContent | null {
  try {
    const root: unknown = JSON.parse(raw, (key, value: unknown) => {
      if (key === "__proto__" || key === "constructor" || key === "prototype") throw new Error("Invalid key");
      return value;
    });
    if (!isRecord(root) || root.type !== "doc") return null;

    const pending = [{ node: root as unknown, depth: 0 }];
    let count = 0;
    while (pending.length > 0) {
      const { node, depth } = pending.pop()!;
      if (++count > 20_000 || depth > 64 || !isRecord(node) || typeof node.type !== "string") return null;
      if (node.text !== undefined && typeof node.text !== "string") return null;
      if (node.attrs !== undefined && node.attrs !== null && !isRecord(node.attrs)) return null;
      if (node.marks !== undefined && (!Array.isArray(node.marks) || node.marks.some(
        (mark) => !isRecord(mark) || typeof mark.type !== "string" || (mark.attrs != null && !isRecord(mark.attrs)),
      ))) return null;
      if (node.content !== undefined) {
        if (!Array.isArray(node.content) || node.content.length + pending.length + count > 20_000) return null;
        for (const child of node.content) pending.push({ node: child, depth: depth + 1 });
      }
    }
    return root as JSONContent;
  } catch {
    return null;
  }
}
