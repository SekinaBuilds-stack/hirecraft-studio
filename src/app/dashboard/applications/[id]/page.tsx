"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api-client";
import type { Analysis, Application, FitStatus } from "@/lib/types";
import { fitScores } from "@/lib/fit";

const FIT_STYLE: Record<FitStatus, string> = {
  strong: "bg-emerald-100 text-emerald-800",
  partial: "bg-amber-100 text-amber-800",
  missing: "bg-rose-100 text-rose-800",
};

const MAX_JOB = 8000;

export default function CoachPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [app, setApp] = useState<Application | null>(null);
  const [hasCv, setHasCv] = useState(false);
  const [jobText, setJobText] = useState("");
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [appRes, profileRes] = await Promise.all([
          apiFetch(`/api/applications/${id}`),
          apiFetch("/api/profile"),
        ]);
        if (appRes.status === 401 || profileRes.status === 401) {
          router.replace("/login");
          return;
        }
        if (appRes.status === 404) {
          if (!cancelled) setNotFound(true);
          return;
        }
        if (cancelled) return;
        if (appRes.ok) {
          const { application } = await appRes.json();
          setApp(application);
          setJobText(application.jobDescription ?? "");
        }
        if (profileRes.ok) {
          const profile = await profileRes.json();
          setHasCv(Boolean(profile.cvText));
        }
      } catch {
        if (!cancelled) setError("Could not load this application.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, router]);

  async function analyze() {
    setError(null);
    setAnalyzing(true);
    try {
      const res = await apiFetch(`/api/applications/${id}/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobDescription: jobText }),
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.details?.[0]?.message ?? data?.error ?? "Analysis failed.");
        return;
      }
      setApp(data.application);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  }

  async function copyOutreach(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy. Select the text and copy it manually.");
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500">
        Loading…
      </main>
    );
  }

  if (notFound || !app) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 text-slate-700">
        <p>{notFound ? "Application not found." : error ?? "Something went wrong."}</p>
        <Link href="/dashboard/board" className="text-indigo-600 hover:underline">
          ← Back to board
        </Link>
      </main>
    );
  }

  const analysis: Analysis | null = app.analysis ?? null;
  const fit = (analysis?.fit ?? []) as { status: string; statusAfter?: string; closesGap?: string }[];
  const scores = fitScores(fit.map((f) => ({ rating: f.status, ratingAfter: f.statusAfter })));
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <Link href="/dashboard/board" className="text-sm text-indigo-600 hover:underline">
          ← Back to board
        </Link>
        <h1 className="mt-3 text-2xl font-bold">{app.role}</h1>
        <p className="text-slate-600">{app.company}</p>

        {/* Input */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold">Job posting</h2>
          <p className="mt-1 text-sm text-slate-500">
            Paste the job description or requirements the company published.
          </p>

          {!hasCv && (
            <div className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
              You haven’t saved a CV yet.{" "}
              <Link href="/dashboard/profile" className="font-medium underline">
                Add your CV
              </Link>{" "}
              to use the coach.
            </div>
          )}

          <textarea
            value={jobText}
            onChange={(e) => setJobText(e.target.value)}
            rows={10}
            placeholder="Paste the job description here…"
            className="mt-3 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <span className={`text-xs ${jobText.length > MAX_JOB ? "text-rose-600" : "text-slate-500"}`}>
              {jobText.length.toLocaleString()} / {MAX_JOB.toLocaleString()} characters
            </span>
            <button
              onClick={analyze}
              disabled={analyzing || !hasCv || jobText.trim().length < 50}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {analyzing ? "Analyzing… (this can take up to 30s)" : analysis ? "Re-run analysis" : "✨ Analyze"}
            </button>
          </div>

          {error && (
            <div role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </div>
          )}
        </section>

        {/* Results */}
        {analysis && (
          <div className="mt-6 space-y-6">
            <div className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-600">
              AI suggestions can be generic or wrong. Check them yourself, and only claim experience
              you really have.
              {app.analyzedAt && <> Analyzed {new Date(app.analyzedAt).toLocaleString()}.</>}
            </div>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-semibold">Overview</h2>
              <p className="mt-2 text-sm text-slate-700">{analysis.summary}</p>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-semibold">Fit check</h2>
              {scores && (
  <p className="mt-2 text-2xl font-bold">
    Fit now: {scores.now}%
    {fit.some((f) => f.statusAfter) && <> → After suggestions: {scores.potential}%</>}
  </p>
)}
              <ul className="mt-3 space-y-3">
                {analysis.fit.map((f, i) => (
                  <li key={i} className="flex gap-3">
                    <span
                      className={`mt-0.5 h-fit shrink-0 rounded-full px-2 py-0.5 text-xs font-medium capitalize ${FIT_STYLE[f.status]}`}
                    >
                      {f.status}
                    </span>
                    <div className="text-sm">
                      <div className="font-medium text-slate-900">{f.requirement}</div>
                      {f.evidence && <div className="text-slate-500">{f.evidence}</div>}
                      {fit[i].closesGap && <div className="text-indigo-700">To improve: {fit[i].closesGap}</div>}
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h2 className="mb-3 font-semibold">MVP ideas to impress them</h2>
              <div className="grid gap-4 md:grid-cols-3">
                {analysis.mvpIdeas.map((idea, i) => (
                  <article key={i} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <h3 className="font-semibold text-slate-900">{idea.title}</h3>
                    {idea.estimatedHours > 0 && (
                      <div className="mt-0.5 text-xs text-slate-500">≈ {idea.estimatedHours} hours</div>
                    )}
                    <p className="mt-2 text-sm text-slate-700">{idea.pitch}</p>
                    {idea.whyItImpresses && (
                      <p className="mt-2 text-sm text-indigo-700">
                        <b>Why it works:</b> {idea.whyItImpresses}
                      </p>
                    )}
                    {idea.stack.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1">
                        {idea.stack.map((s, j) => (
                          <span key={j} className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-700">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}
                    {idea.features.length > 0 && (
                      <ul className="mt-3 list-disc space-y-1 pl-4 text-xs text-slate-600">
                        {idea.features.map((f, j) => (
                          <li key={j}>{f}</li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="font-semibold">CV updates</h2>
              <ul className="mt-3 space-y-4">
                {analysis.cvUpdates.map((u, i) => (
                  <li key={i} className="text-sm">
                    <div className="font-medium text-slate-900">{u.section}</div>
                    <div className="text-slate-700">{u.change}</div>
                    {u.example && (
                      <div className="mt-1 rounded-lg bg-slate-50 px-3 py-2 text-slate-600">
                        <span className="text-xs font-medium uppercase text-slate-400">Example</span>
                        <div className="whitespace-pre-line">{u.example}</div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Outreach angle</h2>
                <button
                  onClick={() => copyOutreach(analysis.outreachAngle)}
                  className="text-xs font-medium text-indigo-600 hover:underline"
                >
                  {copied ? "Copied ✓" : "Copy"}
                </button>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{analysis.outreachAngle}</p>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}