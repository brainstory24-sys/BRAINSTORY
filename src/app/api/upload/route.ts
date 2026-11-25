import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { limited, readRequestBody } from "@/lib/api-guard";
import { getSessionProfile } from "@/lib/auth";
import { uploadBlogImage } from "@/lib/db/storage";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_DOCUMENT_BYTES = 20 * 1024 * 1024;

type DetectedType = { ext: string; mime: string; kind: "image" | "document" };

/** Identifies the real file type from its first bytes, ignoring the name and MIME type the browser claims. */
function sniffFileType(bytes: Uint8Array): DetectedType | null {
  const startsWith = (...signature: number[]) => signature.every((byte, index) => bytes[index] === byte);

  if (startsWith(0xff, 0xd8, 0xff)) return { ext: "jpg", mime: "image/jpeg", kind: "image" };
  if (startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return { ext: "png", mime: "image/png", kind: "image" };
  if (startsWith(0x47, 0x49, 0x46, 0x38)) return { ext: "gif", mime: "image/gif", kind: "image" };
  if (
    startsWith(0x52, 0x49, 0x46, 0x46) &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return { ext: "webp", mime: "image/webp", kind: "image" };
  }
  if (startsWith(0x25, 0x50, 0x44, 0x46, 0x2d)) return { ext: "pdf", mime: "application/pdf", kind: "document" };
  return null;
}

export async function POST(request: Request) {
  const blocked = limited(request, "upload", 40, 10 * 60 * 1000);
  if (blocked) return blocked;

  const profile = await getSessionProfile();
  if (!profile) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (!/^multipart\/form-data\s*;/i.test(contentType)) {
    return NextResponse.json({ success: false, error: "Invalid upload." }, { status: 400 });
  }
  const maxUpload = profile.role === "author" ? MAX_IMAGE_BYTES : MAX_DOCUMENT_BYTES;
  const body = await readRequestBody(request, maxUpload + 1024 * 1024);
  if (!body) {
    return NextResponse.json({ success: false, error: "File is too large." }, { status: 413 });
  }

  let form: FormData;
  try {
    form = await new Response(body, { headers: { "Content-Type": contentType } }).formData();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid upload." }, { status: 400 });
  }

  const file = form.get("file");
  const wantsDocument = form.get("kind") === "document";
  if (wantsDocument && profile.role === "author") {
    return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ success: false, error: "No file received." }, { status: 400 });
  }

  const maxBytes = wantsDocument ? MAX_DOCUMENT_BYTES : MAX_IMAGE_BYTES;
  if (file.size === 0 || file.size > maxBytes) {
    return NextResponse.json(
      { success: false, error: `File must be between 1 byte and ${maxBytes / (1024 * 1024)} MB.` },
      { status: 400 },
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detected = sniffFileType(bytes);
  const expected = wantsDocument ? "document" : "image";
  if (!detected || detected.kind !== expected) {
    return NextResponse.json(
      {
        success: false,
        error: wantsDocument ? "Only PDF files are allowed." : "Only JPG, PNG, WebP or GIF images are allowed.",
      },
      { status: 400 },
    );
  }

  // The stored name is generated here; the visitor's file name is never used.
  const safeFile = new File([bytes], `${randomUUID()}.${detected.ext}`, { type: detected.mime });

  try {
    const url = await uploadBlogImage(safeFile);
    return NextResponse.json({ success: true, url });
  } catch {
    console.error("Upload failed at the storage provider");
    return NextResponse.json({ success: false, error: "Upload failed. Please try again." }, { status: 502 });
  }
}
