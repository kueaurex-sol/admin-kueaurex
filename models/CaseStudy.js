import mongoose from "mongoose";

export const FIELDS = ["title", "slug", "region", "image", "projectScope", "problem",
  "solution", "testimonial", "testimonialName", "websiteLink"];

const shape = Object.fromEntries(FIELDS.map((f) => [f, { type: String, trim: true, default: "" }]));
shape.title = { type: String, trim: true, required: [true, "Title is required"] };
shape.slug = { type: String, required: true, unique: true, match: [/^[a-z0-9-]+$/, "Slug: lowercase letters, numbers, hyphens"] };
shape.websiteLink.match = [/^(https?:\/\/.*)?$/, "Website link must start with http:// or https://"];
shape.order = { type: Number, default: 0 };
shape.published = { type: Boolean, default: true };

export function clean(body) {
  const data = {};
  for (const f of FIELDS) data[f] = String(body[f] ?? "").trim();
  data.slug = (data.slug || data.title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  data.order = Number(body.order) || 0;
  data.published = Boolean(body.published);
  return data;
}

export default mongoose.models.CaseStudy ||
  mongoose.model("CaseStudy", new mongoose.Schema(shape, { timestamps: true }));
