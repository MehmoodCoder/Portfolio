import { Link } from "react-router-dom";
import { ArrowLeft, Compass, FolderKanban } from "lucide-react";
import GlassCard from "../Components/common/GlassCard.jsx";

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[68vh] w-full max-w-3xl items-center justify-center px-4 py-20 sm:px-6">
      <GlassCard className="w-full p-8 text-center sm:p-12">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-500/10 text-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.18)]">
          <Compass className="h-7 w-7" strokeWidth={1.6} />
        </div>
        <p className="font-display text-7xl font-bold tracking-tight prism-text-gradient">
          404
        </p>
        <h1 className="mt-3 font-display text-2xl font-bold text-[#f8fafc] sm:text-3xl">
          Page not found
        </h1>
        <p className="mx-auto mt-2.5 max-w-md text-sm leading-6 text-[#94a3b8]">
          The route you tried to visit doesn&apos;t exist, was renamed, or is currently unavailable.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-6 py-2.5 text-sm font-medium text-cyan-100 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-cyan-300/65 hover:bg-cyan-500/20 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
            Back to Home
          </Link>
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-6 py-2.5 text-sm font-medium text-[#cbd5e1] transition-all hover:-translate-y-0.5 hover:border-white/30 hover:text-white"
          >
            <FolderKanban className="h-4 w-4" strokeWidth={1.6} />
            Explore Projects
          </Link>
        </div>
      </GlassCard>
    </div>
  );
}

export default NotFoundPage;
