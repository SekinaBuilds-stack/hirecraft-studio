import Link from "next/link";
import FitTeaser from "@/components/fit-teaser";

const preview = [
  { status: "Applied", role: "Frontend developer", color: "border-indigo-500", tilt: "-rotate-2" },
  { status: "Review in progress", role: "Full-stack developer", color: "border-amber-400", tilt: "translate-x-2 rotate-1 lg:translate-x-8" },
  { status: "Accepted", role: "Junior software engineer", color: "border-emerald-500", tilt: "-rotate-1" },
];

const features = [
  ["Track every application", "See what you applied for and where each one stands."],
  ["Tailor your CV", "Compare your CV with the job description and see what to improve."],
  ["Build proof of skill", "Get small project ideas that match what the role asks for."],
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#1d1a4a] text-white">
      <div className="mx-auto max-w-6xl px-6 py-6">
        <header className="flex items-center justify-between">
          <span className="text-lg font-bold">Hirecraft</span>
          <Link href="/login" className="rounded-lg px-4 py-2 text-sm font-medium hover:bg-white/10">
            Log in
          </Link>
        </header>

        <section className="grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
          <div className="relative">
            <h1 className="text-4xl font-bold leading-tight sm:text-6xl">
              Your job search, finally in one place
            </h1>
            <p className="mt-5 max-w-md text-lg text-indigo-200">
              Track every job application, and get a game plan for each one.
            </p>
            <Link
              href="/register"
              className="mt-8 inline-block rounded-lg bg-amber-300 px-6 py-3 font-semibold text-[#1d1a4a] hover:bg-amber-200"
            >
              Create your account
            </Link>
            <FitTeaser />
          </div>

          <div aria-hidden="true" className="space-y-4 lg:pr-8">
            {preview.map((p) => (
              <div key={p.status} className={`rounded-xl border-l-8 bg-white p-5 text-slate-900 shadow-xl ${p.color} ${p.tilt}`}>
                <p className="font-semibold">{p.role}</p>
                <p className="text-sm text-slate-600">{p.status}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-8 border-t border-white/15 py-10 md:grid-cols-3">
          {features.map(([title, text]) => (
            <div key={title}>
              <h2 className="font-semibold text-amber-300">{title}</h2>
              <p className="mt-2 text-sm text-indigo-200">{text}</p>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}