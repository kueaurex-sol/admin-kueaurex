import mongoose from "mongoose";

export async function db() {
  if (mongoose.connection.readyState === 1) return;
  global._db ??= mongoose.connect(process.env.MONGODB_URI).catch((e) => {
    global._db = null;
    throw e;
  });
  await global._db;
}
