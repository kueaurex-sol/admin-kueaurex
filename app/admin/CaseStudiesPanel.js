"use client";
import { useEffect, useState } from "react";

const INPUTS = [["title", "Title"], ["slug", "Slug (blank = from title)"], ["region", "Region"],
  ["websiteLink", "Website link"], ["order", "Display order"], ["image", "Image URL or /public path"]];
const AREAS = [["projectScope", "Project scope"], ["problem", "Problem"], ["solution", "Solution"],
  ["testimonial", "Testimonial"], ["testimonialName", "Testimonial name"]];
const EMPTY = { published: true, order: 0 };
const box = "w-full border border-white/20 rounded p-2 bg-transparent";

export default function CaseStudiesPanel() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null); // original slug
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () => fetch("/api/case-studies").then((r) => r.json()).then(setItems)
    .catch(() => setMsg("Couldn't load case studies. Refresh the page."));
  useEffect(() => { load(); }, []);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const open = (item) => { setForm(item || EMPTY); setEditing(item?.slug || null); setMsg(""); };

  async function call(url, options, done) {
    setBusy(true); setMsg("");
    try {
      const res = await fetch(url, options);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      done(json);
    } catch (e) { setMsg(e.message); }
    setBusy(false);
  }

  function save(e) {
    e.preventDefault();
    call(editing ? `/api/case-studies/${editing}` : "/api/case-studies",
      { method: editing ? "PUT" : "POST", body: JSON.stringify(form) },
      (doc) => { open(doc); setMsg("Saved"); load(); });
  }

  function remove() {
    if (!confirm(`Delete "${form.title}"?`)) return;
    call(`/api/case-studies/${editing}`, { method: "DELETE" }, () => { open(null); load(); });
  }

  function upload(e) {
    const file = e.target.files[0];
    if (!file) return;
    const body = new FormData();
    body.set("file", file);
    call("/api/admin/upload", { method: "POST", body }, (j) => set("image", j.url));
  }


  return (
    <div className="p-6 grid gap-8 md:grid-cols-[260px_1fr] content-start">
      <aside className="space-y-2">
        <button onClick={() => open(null)} className="w-full rounded p-2 bg-(--violet,#7c3aed) text-white">New case study</button>
        {items.map((i) => (
          <button key={i._id} onClick={() => open(i)}
            className={`block w-full text-left p-2 rounded ${editing === i.slug ? "bg-white/10" : ""}`}>
            {i.title} {!i.published && <span className="opacity-60">(draft)</span>}
          </button>
        ))}
      </aside>

      <form onSubmit={save} className="max-w-2xl space-y-4">
        <h1 className="text-2xl font-semibold">{editing ? "Edit case study" : "New case study"}</h1>
        {INPUTS.map(([k, label]) => (
          <label key={k} className="block">{label}
            <input className={box} type={k === "order" ? "number" : "text"} required={k === "title"}
              value={form[k] ?? ""} onChange={(e) => set(k, e.target.value)} />
          </label>
        ))}
        <label className="block">Upload image
          <input type="file" accept="image/*" onChange={upload} className={box} />
        </label>
        {form.image && <img src={form.image} alt="Preview" className="h-40 rounded object-cover" />}
        {AREAS.map(([k, label]) => (
          <label key={k} className="block">{label}
            <textarea rows={k === "testimonialName" ? 1 : 4} className={box}
              value={form[k] ?? ""} onChange={(e) => set(k, e.target.value)} />
          </label>
        ))}
        <label className="flex gap-2">
          <input type="checkbox" checked={!!form.published} onChange={(e) => set("published", e.target.checked)} />
          Show on website
        </label>
        {msg && <p role="status">{msg}</p>}
        <div className="flex gap-4">
          <button disabled={busy} className="rounded px-6 py-2 bg-(--violet,#7c3aed) text-white disabled:opacity-50">
            {busy ? "Working…" : "Save"}
          </button>
          {editing && <button type="button" disabled={busy} onClick={remove} className="text-red-400">Delete</button>}
        </div>
      </form>
    </div>
  );
}
