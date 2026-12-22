import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import CaseStudy from "@/models/CaseStudy";

export const dynamic = "force-dynamic";

export default async function Detail({ params }) {
  const { slug } = await params;
  await db();
  const c = await CaseStudy.findOne({ slug, published: true }).lean();
  if (!c) notFound();

  return (
    <main className="min-h-screen bg-(--void,#0d0814) text-(--ivory,#f4eefc) px-6 py-28">
      <article className="max-w-4xl mx-auto space-y-12">
        <header>
          <h1 className="text-5xl md:text-7xl font-semibold mb-3">{c.title}</h1>
          <p className="opacity-60">{c.region}</p>
        </header>
        {c.image && <img src={c.image} alt={c.title} className="w-full rounded-lg" />}
        {[["Project scope", c.projectScope], ["The problem", c.problem], ["Our solution", c.solution]]
          .filter(([, text]) => text)
          .map(([heading, text]) => (
            <section key={heading} className="grid gap-3 md:grid-cols-[200px_1fr] border-t border-white/15 pt-8">
              <h2 className="text-xl font-semibold">{heading}</h2>
              <p className="leading-relaxed opacity-85 whitespace-pre-line">{text}</p>
            </section>
          ))}
        {c.testimonial && (
          <figure className="border-l-4 border-(--violet,#7c3aed) pl-6">
            <blockquote className="text-2xl leading-snug">{c.testimonial}</blockquote>
            <figcaption className="mt-4 opacity-60">{c.testimonialName}</figcaption>
          </figure>
        )}
        {c.websiteLink && (
          <a href={c.websiteLink} target="_blank" rel="noopener noreferrer"
            className="inline-block rounded px-6 py-3 bg-(--violet,#7c3aed) text-white">Visit website</a>
        )}
      </article>
    </main>
  );
}
