"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const links = [
  { href: "/dashboard", label: "Overview", icon: "M4 11l8-7 8 7v9H4z" },
  { href: "/dashboard/board", label: "Job board", icon: "M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v13h-4z" },
  { href: "/dashboard/profile", label: "My CV", icon: "M6 3h9l4 4v14H6zM9 11h7M9 15h7" },
  { href: "/dashboard/fit", label: "Fit check", icon: "M4 12l5 5L20 6" },
  { href: "/dashboard/follow-ups", label: "Follow-ups", icon: "M12 7v5l3 2M12 3a9 9 0 100 18 9 9 0 000-18z" },
  { href: "/dashboard/interview", label: "Interview prep", icon: "M4 5h16v11H9l-5 4z" },
  { href: "/dashboard/help", label: "Help", icon: "M9 9a3 3 0 115 2c-1 1-2 1-2 3M12 18h.01" },
];

const MENU = "M4 6h16M4 12h16M4 18h16";

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false); // phone menu

  async function logout() {
    const res = await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    if (res?.ok) window.location.assign("/login");
    else alert("Log out failed. Please try again.");
  }

  const text = collapsed ? "md:sr-only" : "";
  const item = "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-amber-300";

  return (
    <div className="min-h-screen md:flex">
      <header className="sticky top-0 z-30 flex items-center gap-3 bg-[#1d1a4a] px-3 py-2 text-white md:hidden">
        <button onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="rounded-lg p-2">
          <Icon d={MENU} />
        </button>
        <span className="font-bold">Hirecraft</span>
      </header>

      {open && <div onClick={() => setOpen(false)} aria-hidden="true" className="fixed inset-0 z-40 bg-black/60 md:hidden" />}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col gap-1 overflow-y-auto bg-[#1d1a4a] p-3 text-indigo-100 transition-all duration-300 md:visible md:sticky md:top-0 md:h-screen md:shrink-0 md:translate-x-0 ${open ? "visible translate-x-0" : "invisible -translate-x-full"} ${collapsed ? "md:w-[4.5rem]" : "md:w-60"}`}
      >
        <div className="mb-6 flex items-center justify-between px-1">
          <span className={`text-lg font-bold text-white ${collapsed ? "md:hidden" : ""}`}>Hirecraft</span>
          <button onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-lg p-2 md:hidden">
            <Icon d="M6 6l12 12M18 6L6 18" />
          </button>
          <button onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} className="hidden rounded-lg p-2 hover:bg-white/10 md:block">
            <Icon d={MENU} />
          </button>
        </div>

        <nav className="flex flex-col gap-1">
          {links.map((l) => {
            const active =
              l.href === "/dashboard"
                ? pathname === l.href
                : pathname.startsWith(l.href) || (l.href === "/dashboard/board" && pathname.startsWith("/dashboard/applications"));
            return (
              <Link
                key={l.href}
                href={l.href}
                title={l.label}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`${item} ${active ? "bg-amber-300 text-[#1d1a4a]" : "hover:bg-white/10"}`}
              >
                <Icon d={l.icon} />
                <span className={text}>{l.label}</span>
              </Link>
            );
          })}
        </nav>

        <button onClick={logout} title="Log out" className={`${item} mt-auto hover:bg-white/10`}>
          <Icon d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9" />
          <span className={text}>Log out</span>
        </button>
      </aside>

      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}