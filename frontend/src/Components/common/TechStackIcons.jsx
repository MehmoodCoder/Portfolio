export function TechBadge({ item }) {
  return (
    <div className="group flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#0d1429]/65 px-4 py-3 backdrop-blur-md transition-all duration-200 ease-out hover:-translate-y-1.5 hover:scale-[1.02] hover:border-cyan-400/45 hover:bg-[#111c3a]/85 hover:shadow-[0_14px_30px_-8px_rgba(34,211,238,0.28)]">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#080d1d]/90 transition-transform duration-200 group-hover:scale-110">
        {item.svg}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-[#f8fafc]">{item.name}</p>
        <p className="text-[11px] text-[#94a3b8]">{item.category}</p>
      </div>
    </div>
  );
}

export default TechBadge;
