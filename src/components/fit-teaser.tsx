"use client";

import { useEffect, useState } from "react";
import GalaxyHeader from "@/components/galaxy-header";

export default function FitTeaser() {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const target = 80;
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 1800;
    const start = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const t = Math.min(Math.max(now - start, 0) / duration, 1);
      setValue(Math.round(target * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const color = value >= 75 ? "#34d399" : value >= 50 ? "#fcd34d" : "#fb7185";

  return (
    <div className="mt-4 flex items-center gap-4 lg:absolute lg:top-full">
      <div
        className="grid h-20 w-20 shrink-0 place-items-center rounded-full"
        style={{ background: `conic-gradient(${color} ${value}%, #ffffff26 ${value}%)` }}
      >
        <span className="grid h-16 w-16 place-items-center rounded-full bg-[#1d1a4a] text-xl font-bold" style={{ color }}>
          {value}%
        </span>
      </div>
      <p className="text-sm text-indigo-200">
        <span className="block font-semibold text-white">Know your fit before you apply</span>
        Sample score. Yours comes from your CV and the job.
      </p>
    </div>
  );
}