import "server-only";
import { MongoClient, type Db } from "mongodb";

const globalForMongo = globalThis as unknown as {
  _mongoClientPromise?: Promise<MongoClient>;
};

function getClientPromise(): Promise<MongoClient> {
  if (!globalForMongo._mongoClientPromise) {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error("MONGODB_URI is not set. Add it to .env.local");
    }
    let client: MongoClient;
    try {
      client = new MongoClient(uri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10_000,
        retryWrites: true,
      });
    } catch {
      throw new Error("MONGODB_URI is invalid");
    }
    const options = client.options;
    const isLocal = !options.srvHost && options.hosts.every(({ host }) => host === "localhost" || host === "127.0.0.1" || host === "::1");
    if (process.env.NODE_ENV === "production" && (
      (!isLocal && !options.tls) || options.tlsInsecure || options.tlsAllowInvalidCertificates || options.tlsAllowInvalidHostnames
    )) {
      throw new Error("MongoDB requires verified TLS for production connections to remote servers");
    }
    globalForMongo._mongoClientPromise = client.connect()
      .catch(() => {
        // Do not cache a failed connection, so the next request tries again.
        globalForMongo._mongoClientPromise = undefined;
        throw new Error("Database connection failed");
      });
  }
  return globalForMongo._mongoClientPromise;
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db(process.env.MONGODB_DB || "brainstory");
}

export type ProfileDoc = {
  _id: string;
  full_name: string;
  username: string;
  email: string;
  password_hash: string;
  phone: string | null;
  title: string | null;
  description: string | null;
  avatar_url: string | null;
  role: "super_admin" | "admin" | "author";
  created_at: string;
  updated_at: string;
};

export type CategoryDoc = {
  _id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
};

export type BlogDoc = {
  _id: string;
  title: string;
  slug: string;
  small_description: string;
  content: string;
  image_url: string | null;
  status: "draft" | "published";
  featured: boolean;
  category_id: string | null;
  author_id: string | null;
  published_at: string | null;
  /** Set once subscribers have been e-mailed about this article. */
  notified_at?: string | null;
  created_at: string;
  updated_at: string;
};

export type ProgramDoc = {
  _id: string;
  title: string;
  description: string;
  title_so?: string;
  description_so?: string;
  icon: string;
  image_url?: string;
  status: "draft" | "published";
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export async function getCollections() {
  const db = await getDb();
  return {
    profiles: db.collection<ProfileDoc>("profiles"),
    categories: db.collection<CategoryDoc>("categories"),
    blogs: db.collection<BlogDoc>("blogs"),
    programs: db.collection<ProgramDoc>("programs"),
  };
}
