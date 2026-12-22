import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import CaseStudy, { clean } from "@/models/CaseStudy";

const fail = (error, status) => Response.json({ error }, { status });

export async function PUT(req, { params }) {
  if (!(await isAdmin())) return fail("Log in again", 401);
  const { slug } = await params;
  await db();
  try {
    const doc = await CaseStudy.findOneAndUpdate({ slug }, clean(await req.json()), { new: true, runValidators: true });
    return doc ? Response.json(doc) : fail("Not found", 404);
  } catch (e) {
    return fail(e.code === 11000 ? "That slug already exists" : e.message, 400);
  }
}

export async function DELETE(_req, { params }) {
  if (!(await isAdmin())) return fail("Log in again", 401);
  const { slug } = await params;
  await db();
  await CaseStudy.deleteOne({ slug });
  return Response.json({ ok: true });
}
