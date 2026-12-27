"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api-client";
import type { Application } from "@/lib/types";
import { COLORS, COLUMNS, LABELS } from "@/lib/status";

export default function OverviewPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [apps, setApps] = useState<Application[]>([]);
  const [needsCv, setNeedsCv] = useState(false);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    (async () => {
      try {
        const meRes = await apiFetch("/api/auth/me");
        if (!meRes.ok) return router.replace("/login");
        const { user } = await meRes.json();
        setName(user.name ?? user.email);

        const listRes = await apiFetch("/api/applications");
        if (!listRes.ok) return setState("error");
        setApps((await listRes.json()).applications);

        const cvRes = await apiFetch("/api/profile");
        if (cvRes.ok) {
          const data = await cvRes.json();
          const found = [data, data.profile, data.user].find((o) => o && "cvText" in o);
          setNeedsCv(found ? !found.cvText : false);
        }
        setState("ready");
      } catch {
        setState("error");
      }
    })();
  }, [router]);

  if (state === "loading") return <p className="p-8 text-slate-500">Loading…</p>;
  if (state === "error") return <p className="p-8 text-rose-700">Couldn&apos;t load your overview. Refresh to try again.</p>;

  const recent = [...apps].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 text-slate-900 md:p-8">
      <div className="rounded-2xl bg-[#1d1a4a] p-6 text-white md:p-8">
        <h1 className="text-2xl font-bold">Welcome, {name}</h1>
        <p className="mt-1 text-indigo-200">You&apos;re tracking {apps.length} job application{apps.length === 1 ? "" : "s"}.</p>
        <Link href="/dashboard/board" className="mt-5 inline-block rounded-lg bg-amber-300 px-4 py-2 text-sm font-semibold text-[#1d1a4a]">
          Open job board
        </Link>
      </div>

      {needsCv && (
        <Link href="/dashboard/profile" className="block rounded-xl bg-amber-100 p-4 text-sm font-medium text-amber-900">
          Add your CV so the AI Coach can compare it with your jobs.
        </Link>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {COLUMNS.map((s) => (
          <div key={s} className={`rounded-xl border-t-4 bg-white p-4 shadow-sm ${COLORS[s]}`}>
            <p className="text-3xl font-bold">{apps.filter((a) => a.status === s).length}</p>
            <p className="text-sm text-slate-600">{LABELS[s]}</p>
          </div>
        ))}
      </div>

      <section className="rounded-xl bg-white p-5 shadow-sm">
        <h2 className="mb-2 font-semibold">Recent applications</h2>
        {!recent.length && <p className="text-sm text-slate-500">Nothing yet. Add your first one from the job board.</p>}
        {recent.map((a) => (
          <Link key={a.id} href={`/dashboard/applications/${a.id}`} className="flex justify-between gap-3 border-t border-slate-100 py-3 text-sm hover:bg-slate-50">
            <span><b>{a.company}</b>, {a.role}</span>
            <span className="text-slate-500">{LABELS[a.status]}</span>
          </Link>
        ))}
      </section>
    </div>
  );
}