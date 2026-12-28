const stars = (size: number) => ({
  backgroundImage:
    "radial-gradient(1.5px 1.5px at 20% 30%, #fff 50%, transparent 51%), radial-gradient(1px 1px at 70% 60%, #c7d2fe 50%, transparent 51%), radial-gradient(2px 2px at 45% 80%, #fcd34d 50%, transparent 51%), radial-gradient(1px 1px at 85% 15%, #fff 50%, transparent 51%)",
  backgroundSize: `${size}px ${size}px`,
});

export default function GalaxyHeader({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#6d28d9] px-6 py-12 text-white shadow-xl">
      <div aria-hidden="true" className="absolute inset-0 motion-safe:animate-pulse" style={stars(130)} />
      <div aria-hidden="true" className="absolute inset-0 opacity-60" style={stars(210)} />
      <div aria-hidden="true" className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-fuchsia-500/40 blur-3xl" />
      <div className="relative">
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-2 text-indigo-100">{text}</p>
        {children}
      </div>
    </div>
  );
}