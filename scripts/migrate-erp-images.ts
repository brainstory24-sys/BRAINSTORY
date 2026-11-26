/**
 * Copies every image that still lives on erp.brainstory.so into our own storage
 * (ImageKit when IMAGEKIT_PRIVATE_KEY is set, otherwise public/uploads) and rewrites the
 * article content and cover image to the new URL.
 *
 * Run:  npm run migrate:images           (does the work)
 *       npm run migrate:images -- --dry  (only lists what it would copy)
 *
 * The ERP server must be reachable from the machine running this.
 */
import { getCollections } from "../src/lib/db/mongodb";
import { uploadBlogImage } from "../src/lib/db/storage";

const ERP_URL = /https?:\/\/erp\.brainstory\.so\/[^\s"'<>\\)]+/gi;
const dry = process.argv.includes("--dry");
const cache = new Map<string, string>();

async function copyImage(url: string): Promise<string | null> {
  const cached = cache.get(url);
  if (cached) return cached;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const type = response.headers.get("content-type") ?? "application/octet-stream";
    const name = decodeURIComponent(new URL(url).pathname.split("/").pop() || "image");
    const file = new File([await response.arrayBuffer()], name, { type });
    const stored = await uploadBlogImage(file);
    cache.set(url, stored);
    return stored;
  } catch (error) {
    const cause = error instanceof Error && error.cause instanceof Error ? ` (${error.cause.message})` : "";
    console.error(`  FAILED ${url}: ${error instanceof Error ? error.message : error}${cause}`);
    return null;
  }
}

async function rewrite(text: string): Promise<string> {
  let output = text;
  for (const url of new Set(text.match(ERP_URL) ?? [])) {
    if (dry) {
      console.log(`  would copy ${url}`);
      continue;
    }
    const stored = await copyImage(url);
    if (stored) {
      console.log(`  ${url} -> ${stored}`);
      output = output.split(url).join(stored);
    }
  }
  return output;
}

async function main() {
  const { blogs } = await getCollections();
  const docs = await blogs.find({}).toArray();
  let changed = 0;

  for (const doc of docs) {
    const content = typeof doc.content === "string" ? doc.content : "";
    const cover = typeof doc.image_url === "string" ? doc.image_url : "";
    if (!ERP_URL.test(content) && !ERP_URL.test(cover)) continue;
    ERP_URL.lastIndex = 0;

    console.log(`\n${doc.slug ?? doc._id}`);
    const nextContent = await rewrite(content);
    const nextCover = await rewrite(cover);
    if (dry || (nextContent === content && nextCover === cover)) continue;

    await blogs.updateOne({ _id: doc._id }, { $set: { content: nextContent, image_url: nextCover } });
    changed += 1;
  }

  console.log(dry ? "\nDry run finished." : `\nDone. Updated ${changed} article(s).`);
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
