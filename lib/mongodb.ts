import "server-only";
import { MongoClient } from "mongodb";

// Cliente perezoso: no se crea hasta el primer uso en runtime, para que
// `next build` funcione sin MONGODB_URI (CI, previews). El driver conecta
// solas en la primera operación, así que `db()` puede seguir siendo síncrono
// para las colecciones de la app; el adapter de Auth.js sí necesita la
// promesa de conexión explícita.

declare global {
  var _gmMongoClient: MongoClient | undefined;
  var _gmMongoClientPromise: Promise<MongoClient> | undefined;
}

function getMongoClient(): MongoClient {
  if (!globalThis._gmMongoClient) {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error("MONGODB_URI no está definida");
    }
    globalThis._gmMongoClient = new MongoClient(uri);
  }
  return globalThis._gmMongoClient;
}

export function getMongoClientPromise(): Promise<MongoClient> {
  if (!globalThis._gmMongoClientPromise) {
    globalThis._gmMongoClientPromise = getMongoClient().connect();
  }
  return globalThis._gmMongoClientPromise;
}

export function db() {
  return getMongoClient().db();
}
