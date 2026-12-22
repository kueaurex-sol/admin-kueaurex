import Link from "next/link";
import { db } from "@/lib/db";
import CaseStudy from "@/models/CaseStudy";

export const dynamic = "force-dynamic";

export default async function CaseStudies() {
  await db();
  const items = await CaseStudy.find({ published: true }).sort({ order: 1, createdAt: 1 }).lean();

  return (
    <main className="min-h-screen bg-(--void,#0d0814) text-(--ivory,#f4eefc) px-6 py-28">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-5xl md:text-7xl font-semibold mb-14">Case studies</h1>
        {!items.length && <p>New work is being added. Check back soon.</p>}
        {items.map((c) => (
          <Link key={c.slug} href={`/case-studies/${c.slug}`}
            className="group grid gap-6 md:grid-cols-2 items-center border-t border-white/15 py-10">
            <div className="aspect-video overflow-hidden rounded-lg bg-white/5">
              {c.image && <img src={c.image} alt="" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />}
            </div>
            <div>
              <h2 className="text-3xl mb-2 group-hover:underline">{c.title}</h2>
              <p className="opacity-60 mb-3">{c.region}</p>
              <p className="opacity-80">{c.projectScope}</p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
