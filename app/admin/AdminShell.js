"use client";
import { useCallback, useEffect, useState } from "react";
import CaseStudiesPanel from "./CaseStudiesPanel";
import EnquiriesPanel from "./EnquiriesPanel";

export default function AdminShell() {
  const [tab, setTab] = useState("Enquiries");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/enquiries");
      if (res.status === 401) return window.location.assign("/admin/login");
      if (!res.ok) throw new Error();
      setData(await res.json());
      setError("");
    } catch {
      setError("Couldn't load enquiries. Retrying shortly.");
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 20000); // picks up new submissions
    return () => clearInterval(timer);
  }, [load]);

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    window.location.assign("/admin/login");
  }

  return (
    <main className="min-h-screen bg-(--void,#0d0814) text-(--ivory,#f4eefc) pt-20">
      <nav className="flex flex-wrap gap-2 px-6 border-b border-white/15 pb-3">
        {["Enquiries", "Case studies"].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded ${tab === t ? "bg-(--violet,#7c3aed) text-white" : ""}`}>
            {t}{t === "Enquiries" && data?.newCount ? ` (${data.newCount} new)` : ""}
          </button>
        ))}
        <button onClick={logout} className="ml-auto underline opacity-70">Log out</button>
      </nav>
      {tab === "Case studies" ? <CaseStudiesPanel /> : <EnquiriesPanel data={data} error={error} reload={load} />}
    </main>
  );
}
