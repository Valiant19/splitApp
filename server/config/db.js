import "dotenv/config";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);

export async function connectToMongoDB() {
  await client.connect();
  console.log("Connected to MongoDB");
  return client.db("expense_tracker");
}

export function getDb() {
  if (!db) throw new Error("DB not connected yet");
  return db;
}

export async function disconnectFromMongoDB() {
  await client.close();
}