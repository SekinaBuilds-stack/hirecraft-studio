"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api-client";
import { fitScores } from "@/lib/fit";
import type { Application } from "@/lib/types";

function Score({ target, label }: { target: number; label: string }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const t = Math.min((now - start) / 1200, 1);
      setValue(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [target]);

  const color = value >= 75 ? "#10b981" : value >= 50 ? "#f59e0b" : "#f43f5e";

  return (
    <div className="text-center">
      <div
        className="grid h-60 w-60 place-items-center rounded-full"
        style={{ background: `conic-gradient(#6366f1, ${color} ${value}%, #e2e8f0 ${value}%)` }}
      >
        <span className="grid h-48 w-48 place-items-center rounded-full bg-white text-6xl font-bold" style={{ color }}>
          {value}%
        </span>
      </div>
      <p className="mt-3 font-medium text-slate-700">{label}</p>
    </div>
  );
}

export default function FitPage() {
  const router = useRouter();
  const [apps, setApps] = useState<Application[]>([]);
  const [id, setId] = useState("");
  const [result, setResult] = useState<{ now: number; potential: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      const res = await apiFetch("/api/applications");
      if (res.status === 401) return router.replace("/login");
      if (!res.ok) return setError("Could not load your applications.");
      const { applications } = await res.json();
      setApps(applications);
      setId(applications[0]?.id ?? "");
    })().catch(() => setError("Network error. Please try again."));
  }, [router]);

  async function check() {
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const res = await apiFetch(`/api/applications/${id}`);
      if (res.status === 401) return router.replace("/login");
      if (!res.ok) throw new Error("Could not load this application.");
      let { application } = await res.json();

      // Use the saved analysis if it has the new ratings, otherwise ask the AI
      if (!application.analysis?.fit?.some((f: { statusAfter?: string }) => f.statusAfter)) {
        if ((application.jobDescription ?? "").trim().length < 50) {
          throw new Error("Open this job, paste its description and run the analysis first.");
        }
        const run = await apiFetch(`/api/applications/${id}/analyze`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jobDescription: application.jobDescription }),
        });
        const data = await run.json().catch(() => null);
        if (!run.ok) throw new Error(data?.error ?? "Fit check failed.");
        application = data.application;
      }

      const scores = fitScores(
        application.analysis.fit.map((f: { status: string; statusAfter?: string }) => ({
          rating: f.status,
          ratingAfter: f.statusAfter,
        })),
      );
      if (!scores) throw new Error("No requirements were found in this job description.");
      setResult(scores);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl p-6 text-slate-900 md:p-10">
      <h1 className="text-3xl font-bold text-[#1d1a4a]">Fit check</h1>
      <p className="mt-1 text-slate-600">See how well your saved CV matches a job.</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <select
          aria-label="Choose a job"
          value={id}
          onChange={(e) => {
            setId(e.target.value);
            setResult(null);
          }}
          disabled={busy}
          className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2"
        >
          {apps.map((a) => (
            <option key={a.id} value={a.id}>{a.company}, {a.role}</option>
          ))}
        </select>
        <button onClick={check} disabled={!id || busy} className="rounded-lg bg-[#1d1a4a] px-5 py-2 font-semibold text-white disabled:opacity-50">
          {busy ? "Checking…" : "Check for fit"}
        </button>
      </div>

      {error && <p role="alert" className="mt-4 text-rose-700">{error}</p>}

      {result && (
        <div className="mt-10">
          <div className="flex flex-wrap justify-center gap-10">
            <Score target={result.now} label="Fit now" />
            <Score target={result.potential} label="After projects and CV changes" />
          </div>
          <p className="mt-6 text-center text-sm text-slate-500">
            An estimate of your match, not your chance of being hired.{" "}
            <Link href={`/dashboard/applications/${id}`} className="text-indigo-600 underline">See the details</Link>
          </p>
        </div>
      )}
    </div>
  );
}