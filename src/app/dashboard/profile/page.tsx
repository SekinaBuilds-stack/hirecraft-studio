"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api-client";
import CvUpload from "@/components/cv-upload";

const MAX = 8000;

export default function ProfilePage() {
  const router = useRouter();
  const [cv, setCv] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "error"; text: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await apiFetch("/api/profile");
        if (res.status === 401) {
          router.replace("/login");
          return;
        }
        if (res.ok && !cancelled) {
          const data = await res.json();
          setCv(data.cvText ?? "");
        }
      } catch {
        if (!cancelled) setMessage({ type: "error", text: "Could not load your CV." });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage(null);
    setSaving(true);
    try {
      const res = await apiFetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cvText: cv }),
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const first = data?.details?.[0]?.message;
        setMessage({ type: "error", text: first ?? data?.error ?? "Could not save." });
        return;
      }
      setMessage({ type: "ok", text: "CV saved." });
    } catch {
      setMessage({ type: "error", text: "Network error. Please try again." });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500">
        Loading…
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-3xl px-4 py-8">
        <Link href="/dashboard" className="text-sm text-indigo-600 hover:underline">
          ← Back to board
        </Link>
        <h1 className="mt-3 text-2xl font-bold">My CV</h1>
        <p className="mt-1 text-sm text-slate-600">
          Paste your CV as plain text. The AI Coach reads it to compare you against each job.
        </p>

              <div className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          <b>Privacy:</b> when you run an analysis, your CV text is sent to Google’s Gemini API. On
          the free tier, Google may use submitted content to improve its products. Remove your phone
          number, home address, and ID numbers, and only paste what you’re comfortable sharing.
        </div>

        <form onSubmit={onSave} className="mt-4 space-y-3">
         <CvUpload value={cv} onText={setCv} />
          <textarea
            value={cv}
            onChange={(e) => setCv(e.target.value)}
            rows={20}
            placeholder="Paste your CV here…"
            className="w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
          />
          <div className="flex items-center justify-between">
            <span className={`text-xs ${cv.length > MAX ? "text-rose-600" : "text-slate-500"}`}>
              {cv.length.toLocaleString()} / {MAX.toLocaleString()} characters
            </span>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save CV"}
            </button>
          </div>
          {message && (
            <div
              role="status"
              className={`rounded-lg px-3 py-2 text-sm ${
                message.type === "ok" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
              }`}
            >
              {message.text}
            </div>
          )}
        </form>
      </div>
    </main>
  );
}