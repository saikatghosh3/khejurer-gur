import dns from "node:dns";
import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI;

/*
 * On some local networks Node's default resolver refuses SRV queries
 * (`querySrv ECONNREFUSED`) which breaks `mongodb+srv://` URIs. If
 * MONGODB_DNS_SERVERS is set we point Node at those resolvers instead.
 */
const dnsServers = (process.env.MONGODB_DNS_SERVERS || "")
  .split(",")
  .map((server) => server.trim())
  .filter(Boolean);

if (dnsServers.length > 0) {
  try {
    dns.setServers(dnsServers);
  } catch {
    // Ignore — the driver will fall back to the system resolver.
  }
}

const DB_NAME = process.env.MONGODB_DB || "nobanno_gur";
const options = { serverSelectionTimeoutMS: 15_000, maxPoolSize: 10 };

declare global {
  // eslint-disable-next-line no-var
  var __mongoClientPromise: Promise<MongoClient> | undefined;
}

let cachedClient: Promise<MongoClient> | null = null;

function getClient(): Promise<MongoClient> {
  if (!uri) {
    throw new Error(
      "MONGODB_URI is missing. Add your MongoDB connection string to .env",
    );
  }

  if (process.env.NODE_ENV === "development") {
    if (!global.__mongoClientPromise) {
      global.__mongoClientPromise = new MongoClient(uri, options).connect();
    }
    return global.__mongoClientPromise;
  }

  if (!cachedClient) {
    cachedClient = new MongoClient(uri, options).connect();
  }
  return cachedClient;
}

export async function getDb(): Promise<Db> {
  const client = await getClient();
  return client.db(DB_NAME);
}
