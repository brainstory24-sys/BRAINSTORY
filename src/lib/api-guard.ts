import { NextResponse } from "next/server";
import { parseEditorDocument } from "@/lib/editor-document";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

/** Returns a 429 response when this client has made too many requests, otherwise null. */
export function limited(request: Request, scope: string, limit: number, windowMs: number): NextResponse | null {
  const result = rateLimit(`${scope}:${getClientIp(request.headers)}`, limit, windowMs);
  if (result.ok) return null;
  return NextResponse.json(
    { success: false, error: "Too many requests. Please wait a moment and try again." },
    { status: 429, headers: { "Retry-After": String(result.retryAfterSeconds) } },
  );
}

/**
 * Reads a JSON object body. Returns null for malformed JSON, non-objects or oversized bodies
 * instead of throwing, so handlers can answer with a clean 400.
 */
export async function readJson<T = Record<string, unknown>>(request: Request, maxBytes = 3_000_000): Promise<T | null> {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") return null;
  const body = await readRequestBody(request, maxBytes);
  if (!body) return null;
  try {
    const value: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(body));
    return value && typeof value === "object" && !Array.isArray(value) ? (value as T) : null;
  } catch {
    return null;
  }
}

export async function readRequestBody(request: Request, maxBytes: number): Promise<Uint8Array<ArrayBuffer> | null> {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (!request.body || !Number.isSafeInteger(declared) || declared < 0 || declared > maxBytes) return null;

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > maxBytes) {
        void reader.cancel().catch(() => {});
        return null;
      }
      chunks.push(value);
    }
    const body = new Uint8Array(length);
    let offset = 0;
    for (const chunk of chunks) {
      body.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return body;
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export function cleanFormText(value: unknown, multiline = false): string {
  if (typeof value !== "string") return "";
  return Array.from(value.normalize("NFC").replace(/\r\n?/g, "\n"))
    .filter((character) => {
      const code = character.charCodeAt(0);
      return (multiline && (code === 9 || code === 10)) || (code >= 32 && (code < 127 || code > 159));
    })
    .join("")
    .trim();
}

export function badRequest(message = "Invalid request.") {
  return NextResponse.json({ success: false, error: message }, { status: 400 });
}

/**
 * Article content is stored as editor JSON. Reject documents that try to smuggle prototype keys
 * (`__proto__`, `constructor`, `prototype`), which some editor versions mishandle.
 */
export function isSafeEditorContent(content: string): boolean {
  const input = content.trim();
  return !input.startsWith("{") || parseEditorDocument(input) !== null;
}
