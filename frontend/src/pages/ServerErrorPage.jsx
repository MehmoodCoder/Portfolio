import { AlertOctagon, ArrowLeft, RotateCcw } from "lucide-react";
import PrismBackground from "../Components/common/PrismBackground.jsx";
import GlassCard from "../Components/common/GlassCard.jsx";

export function ServerErrorPage({
  message = "Something unexpected went wrong on our side.",
  onRetry,
}) {
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-x-hidden bg-[#050713] px-4 py-20 text-[#f8fafc] sm:px-6">
      <PrismBackground />
      <GlassCard className="relative z-10 w-full max-w-2xl p-8 text-center sm:p-12">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-400/35 bg-violet-500/10 text-violet-300 shadow-[0_0_24px_rgba(139,92,246,0.22)]">
          <AlertOctagon className="h-7 w-7" strokeWidth={1.6} />
        </div>
        <p className="font-display text-7xl font-bold tracking-tight prism-text-gradient">
          500
        </p>
        <h1 className="mt-3 font-display text-2xl font-bold text-[#f8fafc] sm:text-3xl">
          Unexpected server error
        </h1>
        <p className="mx-auto mt-2.5 max-w-md text-sm leading-6 text-[#94a3b8]">
          {message}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-6 py-2.5 text-sm font-medium text-cyan-200 transition-all hover:-translate-y-0.5 hover:border-cyan-300/60 hover:bg-cyan-500/20 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.6} />
              Reload App
            </button>
          ) : null}
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-6 py-2.5 text-sm font-medium text-[#f8fafc] transition-all hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/[0.1]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
            Back to Home
          </a>
        </div>
      </GlassCard>
    </div>
  );
}

export default ServerErrorPage;
