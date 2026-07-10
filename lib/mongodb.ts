import "server-only";
import { MongoClient } from "mongodb";

// Cliente perezoso: no se crea hasta el primer uso en runtime, para que
// `next build` funcione sin MONGODB_URI (CI, previews). En desarrollo se
// cachea en globalThis para sobrevivir al HMR.

declare global {
  var _gmMongoClient: MongoClient | undefined;
}

export function getMongoClient(): MongoClient {
  if (!globalThis._gmMongoClient) {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error("MONGODB_URI no está definida");
    }
    globalThis._gmMongoClient = new MongoClient(uri);
  }
  return globalThis._gmMongoClient;
}

export function db() {
  return getMongoClient().db();
}
