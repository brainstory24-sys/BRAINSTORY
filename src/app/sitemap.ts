import type { MetadataRoute } from "next";
import { getCollections, getDb } from "@/lib/db/mongodb";

export const dynamic = "force-dynamic";

const STATIC_PATHS = [
  "",
  "/about",
  "/programs",
  "/projects",
  "/advocacy",
  "/impact",
  "/booklet",
  "/report",
  "/articles",
  "/governance",
  "/policies",
  "/contact",
  "/donate",
  "/privacy",
  "/terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const entries: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => ({ url: `${base}${path}` }));

  try {
    const { blogs } = await getCollections();
    const posts = await blogs
      .find({ status: "published" }, { projection: { slug: 1, updated_at: 1 } })
      .toArray();
    for (const post of posts) {
      entries.push({ url: `${base}/articles/${post.slug}`, lastModified: new Date(post.updated_at) });
    }

    const db = await getDb();
    const policies = await db.collection("policies").find({ published: true }, { projection: { slug: 1 } }).toArray();
    for (const policy of policies) {
      entries.push({ url: `${base}/policies/${String(policy.slug)}` });
    }

    const projects = await db.collection("projects").find({ published: true }, { projection: { _id: 1 } }).toArray();
    for (const project of projects) {
      entries.push({ url: `${base}/projects/${encodeURIComponent(String(project._id))}` });
    }
  } catch {
    // If the database is unreachable the static pages are still listed.
  }

  return entries;
}
