"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api-client";
import type { Application } from "@/lib/types";
import { LABELS } from "@/lib/status";

const WAIT_DAYS = 10;

type Item = Application & { updatedAt?: string; days: number };

export default function FollowUpsPage() {
  const router = useRouter();
  const [items, setItems] = useState<Item[] | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    (async () => {
      const res = await apiFetch("/api/applications");
      if (res.status === 401) return router.replace("/login");
      if (!res.ok) return setError("Could not load your applications.");
      const { applications } = await res.json();
      setItems(
        (applications as Item[])
          .filter((a) => a.status === "APPLIED" || a.status === "INTERVIEW")
          .map((a) => ({
            ...a,
            days: Math.floor((Date.now() - new Date(a.updatedAt ?? a.createdAt).getTime()) / 86_400_000),
          }))
          .filter((a) => a.days >= WAIT_DAYS)
          .sort((a, b) => b.days - a.days),
      );
    })().catch(() => setError("Network error. Please try again."));
  }, [router]);

  async function copy(a: Item) {
    const text = `Hello,\n\nI applied for the ${a.role} position at ${a.company} and wanted to ask whether there is any update. I'm still very interested and happy to share anything else you need.\n\nThank you.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(a.id);
    } catch {
      setError("Could not copy the message.");
    }
  }

  return (
    <div className="mx-auto max-w-3xl p-6 text-slate-900 md:p-10">
      <h1 className="text-3xl font-bold text-[#1d1a4a]">Follow-ups</h1>
      <p className="mt-1 text-slate-600">Applications with no changes for {WAIT_DAYS} days or more.</p>
      {error && <p role="alert" className="mt-4 text-rose-700">{error}</p>}
      {items?.length === 0 && <p className="mt-6 rounded-xl bg-white p-6 text-slate-500">Nothing needs a follow-up right now.</p>}

      <div className="mt-6 space-y-3">
        {items?.map((a) => (
          <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-l-4 border-amber-400 bg-white p-4 shadow-sm">
            <div>
              <Link href={`/dashboard/applications/${a.id}`} className="font-semibold hover:underline">
                {a.company}, {a.role}
              </Link>
              <p className="text-sm text-slate-500">{LABELS[a.status]}, unchanged for {a.days} days</p>
            </div>
            <button onClick={() => copy(a)} className="rounded-lg bg-[#1d1a4a] px-4 py-2 text-sm font-medium text-white">
              {copied === a.id ? "Copied" : "Copy follow-up message"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}