// Paste your LOCAL array below, then: node --env-file=.env.local scripts/seed.mjs
import mongoose from "mongoose";

const LOCAL = [];

await mongoose.connect(process.env.MONGODB_URI);
const col = mongoose.connection.collection("casestudies");
await col.createIndex({ slug: 1 }, { unique: true });
for (const [order, item] of LOCAL.entries()) {
  await col.updateOne({ slug: item.slug },
    { $setOnInsert: { ...item, order, published: true, createdAt: new Date() } }, { upsert: true });
}
console.log(`Seeded ${LOCAL.length}`);
await mongoose.disconnect();
