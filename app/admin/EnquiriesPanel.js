"use client";
import { useState } from "react";

const HIDDEN = ["_id", "__v", "status", "receivedAt", "createdAt", "updatedAt"];
const label = (k) => k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
const show = (v) => Array.isArray(v) ? v.join(", ") : typeof v === "object" ? JSON.stringify(v) : String(v);

export default function EnquiriesPanel({ data, error, reload }) {
  const [failed, setFailed] = useState("");

  async function send(method, body) {
    const res = await fetch("/api/admin/enquiries", { method, body: JSON.stringify(body) });
    setFailed(res.ok ? "" : "That change didn't save. Try again.");
    reload();
  }

  if (!data) return <p className="p-6">{error || "Loading enquiries…"}</p>;

  return (
    <div className="p-6 max-w-3xl space-y-4">
      {(error || failed) && <p role="alert" className="text-red-400">{error || failed}</p>}
      {!data.items.length && (
        <p>No submissions in “{data.name}” yet. Collections in this database: {data.collections.join(", ") || "none"}.</p>
      )}
      {data.items.map((e) => (
        <article key={e._id} className="border border-white/15 rounded-lg p-4">
          <p className="opacity-60 mb-2">{e.receivedAt && new Date(e.receivedAt).toLocaleString()}</p>
          <dl className="grid gap-x-4 gap-y-1 sm:grid-cols-[140px_1fr]">
            {Object.entries(e)
              .filter(([k, v]) => !HIDDEN.includes(k) && v !== "" && v != null)
              .map(([k, v]) => (
                <div key={k} className="contents">
                  <dt className="opacity-60">{label(k)}</dt>
                  <dd className="break-words whitespace-pre-line">{show(v)}</dd>
                </div>
              ))}
          </dl>
          <div className="flex gap-4 mt-4">
            <select aria-label="Status" value={e.status || "new"}
              onChange={(ev) => send("PATCH", { id: e._id, status: ev.target.value })}
              className="border border-white/20 rounded p-1 bg-(--void,#0d0814)">
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="closed">Closed</option>
            </select>
            <button onClick={() => confirm("Delete this enquiry?") && send("DELETE", { id: e._id })}
              className="text-red-400">Delete</button>
          </div>
        </article>
      ))}
    </div>
  );
}
