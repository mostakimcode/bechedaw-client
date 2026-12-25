import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
let client;
let promise;
export function getMongoClient() {
  if (!uri) throw new Error("MONGODB_URI is not set for the web app (Better Auth adapter)");
  if (!client) client = new MongoClient(uri, { maxPoolSize: 10 });
  return client;
}
export async function getDb() {
  if (!promise) {
    const c = getMongoClient();
    promise = c.connect().then(() => c.db(process.env.MONGODB_DB_NAME || "bechedaw"));
  }
  return promise;
}
