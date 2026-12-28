"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api-client";
import type { Application } from "@/lib/types";

type Question = { question: string; why: string; tip: string };

export default function InterviewPage() {
  const [apps, setApps] = useState<Application[]>([]);
  const [id, setId] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch("/api/applications")
      .then(async (res) => {
        if (res.status === 401) return window.location.assign("/login");
        const { applications } = await res.json();
        setApps(applications);
        setId(applications[0]?.id ?? "");
      })
      .catch(() => setError("Could not load your applications."));
  }, []);

  async function generate() {
    setBusy(true);
    setError("");
    setQuestions([]);
    try {
      const res = await apiFetch(`/api/applications/${id}/interview`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) setError(data.error);
      else setQuestions(data.questions);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl p-6 text-slate-900 md:p-10">
      <h1 className="text-3xl font-bold text-[#1d1a4a]">Interview prep</h1>
      <div className="mt-6 flex flex-wrap gap-3">
        <select aria-label="Choose a job" value={id} disabled={busy} onChange={(e) => { setId(e.target.value); setQuestions([]); }} className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2">
          {apps.map((a) => <option key={a.id} value={a.id}>{a.company}, {a.role}</option>)}
        </select>
        <button onClick={generate} disabled={!id || busy} className="rounded-lg bg-[#1d1a4a] px-5 py-2 font-semibold text-white disabled:opacity-50">
          {busy ? "Preparing…" : "Get questions"}
        </button>
      </div>
      {error && <p role="alert" className="mt-4 text-rose-700">{error}</p>}
      <div className="mt-6 space-y-3">
        {questions.map((q, i) => (
          <details key={i} className="rounded-xl bg-white p-4 shadow-sm">
            <summary className="cursor-pointer font-semibold">{q.question}</summary>
            <p className="mt-2 text-sm text-slate-600">{q.why}</p>
            <p className="mt-2 text-sm text-indigo-700">Tip: {q.tip}</p>
          </details>
        ))}
      </div>
    </div>
  );
}