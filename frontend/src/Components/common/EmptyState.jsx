import { Inbox } from "lucide-react";
import GlassCard from "./GlassCard.jsx";

export function EmptyState({
  icon: Icon = Inbox,
  title = "Nothing here yet",
  description = "Check back soon or adjust your filters.",
  action = null,
  className = "",
}) {
  return (
    <GlassCard className={`flex flex-col items-center justify-center px-6 py-14 text-center ${className}`}>
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-400/25 bg-cyan-500/10 text-cyan-300">
        <Icon className="h-6 w-6" strokeWidth={1.6} />
      </div>
      <h3 className="text-lg font-semibold text-[#f8fafc]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#94a3b8]">{description}</p>
      {action ? <div className="mt-6">{action}</div> : null}
    </GlassCard>
  );
}

export default EmptyState;
