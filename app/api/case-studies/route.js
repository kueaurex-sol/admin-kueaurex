import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import CaseStudy, { clean } from "@/models/CaseStudy";

export const dynamic = "force-dynamic";

export async function GET() {
  await db();
  const filter = (await isAdmin()) ? {} : { published: true };
  return Response.json(await CaseStudy.find(filter).sort({ order: 1, createdAt: 1 }).lean());
}

export async function POST(req) {
  if (!(await isAdmin())) return Response.json({ error: "Log in again" }, { status: 401 });
  await db();
  try {
    return Response.json(await CaseStudy.create(clean(await req.json())), { status: 201 });
  } catch (e) {
    return Response.json({ error: e.code === 11000 ? "That slug already exists" : e.message }, { status: 400 });
  }
}
