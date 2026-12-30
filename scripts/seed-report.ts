// Loads the Forum report into MongoDB. Safe to run again: an existing report (and any edits) is left alone.
import { readFile } from "node:fs/promises";
import { MongoClient } from "mongodb";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI must be set in .env.local");
  const report = JSON.parse(await readFile("scripts/data/report.json", "utf8"));

  const client = await new MongoClient(uri).connect();
  try {
    const result = await client
      .db(process.env.MONGODB_DB || "brainstory")
      .collection<{ _id: string }>("reports")
      .updateOne(
        { _id: "forum-2026" },
        { $setOnInsert: { ...report, updated_at: new Date().toISOString() } },
        { upsert: true },
      );
    console.log(result.upsertedCount ? "Report saved." : "Report already exists, nothing changed.");
  } finally {
    await client.close();
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
