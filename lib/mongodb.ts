import "server-only";
import { MongoClient } from "mongodb";

declare global {
  var _gmMongoClientPromise: Promise<MongoClient> | undefined;
}

function createClientPromise(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI no está definida");
  }
  const client = new MongoClient(uri);
  return client.connect();
}

export function getMongoClientPromise(): Promise<MongoClient> {
  if (!globalThis._gmMongoClientPromise) {
    globalThis._gmMongoClientPromise = createClientPromise();
  }
  return globalThis._gmMongoClientPromise;
}

export async function db() {
  const client = await getMongoClientPromise();
  return client.db();
}
