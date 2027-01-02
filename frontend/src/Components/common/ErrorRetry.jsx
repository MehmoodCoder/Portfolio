import { AlertTriangle, RotateCcw } from "lucide-react";
import GlassCard from "./GlassCard.jsx";

export function ErrorRetry({
  title = "Could not load data",
  message = "Something went wrong while contacting the server.",
  onRetry,
  className = "",
}) {
  return (
    <GlassCard
      className={`flex flex-col items-center justify-center border-rose-500/25 px-6 py-12 text-center ${className}`}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/10 text-rose-300">
        <AlertTriangle className="h-6 w-6" strokeWidth={1.6} />
      </div>
      <h3 className="text-lg font-semibold text-[#f8fafc]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#94a3b8]">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-5 py-2 text-sm font-medium text-cyan-200 transition-all hover:-translate-y-0.5 hover:border-cyan-400/60 hover:bg-cyan-500/20"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={1.6} />
          Try Again
        </button>
      ) : null}
    </GlassCard>
  );
}

export default ErrorRetry;
