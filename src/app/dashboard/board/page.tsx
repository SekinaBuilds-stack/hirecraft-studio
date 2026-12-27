"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api-client";
import type { Application, Status } from "@/lib/types";
import { COLORS, COLUMNS, LABELS } from "@/lib/status";
import { ApplicationCard } from "@/components/application-card";
import { ApplicationDialog } from "@/components/application-dialog";

export default function DashboardPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [apps, setApps] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState<{ open: boolean; app: Application | null }>({ open: false, app: null });
  const [toast, setToast] = useState<string | null>(null);

  function showToast(message: string) {
    setToast(message);
    setTimeout(() => setToast(null), 4000);
  }

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const meRes = await apiFetch("/api/auth/me");
        if (!meRes.ok) return router.replace("/login");
        const me = await meRes.json();
        const listRes = await apiFetch("/api/applications");
        if (cancelled) return;
        setName(me.user.name ?? me.user.email);
        if (listRes.ok) setApps((await listRes.json()).applications);
        else showToast("Could not load your applications.");
      } catch {
        if (!cancelled) showToast("Network error. Is the server running?");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function handleMove(app: Application, status: Status) {
    if (status === app.status) return;
    setApps((prev) => prev.map((a) => (a.id === app.id ? { ...a, status } : a)));
    try {
      const res = await apiFetch(`/api/applications/${app.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.status === 401) return router.replace("/login");
      if (!res.ok) throw new Error("failed");
      const { application } = await res.json();
      setApps((prev) => prev.map((a) => (a.id === app.id ? application : a)));
    } catch {
      setApps((prev) => prev.map((a) => (a.id === app.id ? app : a)));
      showToast("Could not move the card. Please try again.");
    }
  }

  async function handleDelete(app: Application) {
    if (!confirm(`Delete “${app.role}” at ${app.company}?`)) return;
    try {
      const res = await apiFetch(`/api/applications/${app.id}`, { method: "DELETE" });
      if (res.status === 401) return router.replace("/login");
      if (!res.ok) throw new Error("failed");
      setApps((prev) => prev.filter((a) => a.id !== app.id));
    } catch {
      showToast("Could not delete. Please try again.");
    }
  }

  function handleSaved(saved: Application) {
    setApps((prev) =>
      prev.some((a) => a.id === saved.id) ? prev.map((a) => (a.id === saved.id ? saved : a)) : [saved, ...prev],
    );
    setDialog({ open: false, app: null });
  }

  if (loading) return <p className="p-8 text-slate-500">Loading your applications…</p>;

  const q = search.trim().toLowerCase();
  const shown = apps.filter((a) => `${a.company} ${a.role}`.toLowerCase().includes(q));
  const count = (s: Status) => apps.filter((a) => a.status === s).length;
  const columns: Status[] = count("WISHLIST") ? ["WISHLIST", ...COLUMNS] : COLUMNS;

  return (
    <div className="p-4 text-slate-900 md:p-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1d1a4a]">Your job board</h1>
          <p className="text-sm text-slate-600">
            {name}, you have {apps.length} total, {count("INTERVIEW")} in review and {count("OFFER")} accepted.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            type="search"
            aria-label="Search company or role"
            placeholder="Search company or role"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-60 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
          <button
            onClick={() => setDialog({ open: true, app: null })}
            className="rounded-lg bg-[#1d1a4a] px-4 py-2 text-sm font-medium text-white hover:bg-indigo-900"
          >
            Add application
          </button>
        </div>
      </div>

      <div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {columns.map((status) => {
          const list = shown.filter((a) => a.status === status);
          return (
            <section key={status} className={`rounded-xl border-t-4 bg-slate-100 p-3 ${COLORS[status]}`}>
              <h2 className="mb-3 flex justify-between text-sm font-semibold">
                {LABELS[status]} <span className="text-slate-500">{list.length}</span>
              </h2>
              <div className="space-y-3">
                {list.map((app) => (
                  <ApplicationCard
                    key={app.id}
                    app={app}
                    onMove={(s) => handleMove(app, s)}
                    onEdit={() => setDialog({ open: true, app })}
                    onDelete={() => handleDelete(app)}
                  />
                ))}
                {!list.length && <p className="py-4 text-center text-xs text-slate-500">Nothing here yet</p>}
              </div>
            </section>
          );
        })}
      </div>

      {dialog.open && (
        <ApplicationDialog application={dialog.app} onClose={() => setDialog({ open: false, app: null })} onSaved={handleSaved} />
      )}
      {toast && (
        <div role="status" className="fixed bottom-4 left-1/2 -translate-x-1/2 rounded-lg bg-slate-900 px-4 py-2 text-sm text-white">
          {toast}
        </div>
      )}
    </div>
  );
}