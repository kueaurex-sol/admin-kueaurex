import mongoose from "mongoose";
import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";

// Must match the collection your contact form saves to (model "Contact" -> "contacts")
const COLLECTION = "contacts";
const STATUSES = ["new", "contacted", "closed"];
const deny = () => Response.json({ error: "Log in again" }, { status: 401 });
const col = () => mongoose.connection.collection(COLLECTION);

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return deny();
  await db();
  const docs = await col().find().sort({ _id: -1 }).limit(200).toArray();
  const newCount = await col().countDocuments({ status: { $nin: ["contacted", "closed"] } });
  const collections = docs.length ? [] :
    (await mongoose.connection.db.listCollections().toArray()).map((c) => c.name);
  const items = docs.map((d) => ({ ...d, receivedAt: d._id.getTimestamp?.() }));
  return Response.json({ items, newCount, collections, name: COLLECTION });
}

export async function PATCH(req) {
  if (!(await isAdmin())) return deny();
  const { id, status } = await req.json();
  if (!mongoose.isValidObjectId(id) || !STATUSES.includes(status))
    return Response.json({ error: "Invalid request" }, { status: 400 });
  await db();
  await col().updateOne({ _id: new mongoose.Types.ObjectId(id) }, { $set: { status } });
  return Response.json({ ok: true });
}

export async function DELETE(req) {
  if (!(await isAdmin())) return deny();
  const { id } = await req.json();
  if (!mongoose.isValidObjectId(id)) return Response.json({ error: "Invalid request" }, { status: 400 });
  await db();
  await col().deleteOne({ _id: new mongoose.Types.ObjectId(id) });
  return Response.json({ ok: true });
}
