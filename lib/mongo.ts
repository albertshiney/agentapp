import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error("MONGODB_URI is not set");

const globalForMongo = globalThis as unknown as { _mongoClient?: Promise<MongoClient> };

export const clientPromise: Promise<MongoClient> =
  globalForMongo._mongoClient ?? (globalForMongo._mongoClient = new MongoClient(uri).connect());

export async function db(): Promise<Db> {
  const client = await clientPromise;
  return client.db();
}
