import { motion } from "framer-motion";
import { ShieldCheck, Terminal } from "lucide-react";

/**
 * Developer-focused Midnight Prism hero centerpiece:
 * code card + live architectural layers + crisp brand mark (zero cartoon avatars).
 */
export function PrismArtwork({ compact = false }) {
  if (compact) {
    return (
      <div className="relative mx-auto flex aspect-square w-full max-w-[270px] items-center justify-center">
        <div
          aria-hidden="true"
          className="absolute inset-4 rounded-full bg-gradient-to-tr from-blue-600/25 via-cyan-400/20 to-violet-600/25 blur-3xl"
        />
        <motion.div
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
          className="absolute inset-3 rounded-[2.5rem] border border-cyan-400/20"
        />
        <div className="relative flex w-full flex-col items-center justify-center rounded-3xl border border-white/12 bg-[#0d1429]/80 p-8 text-center shadow-[0_24px_64px_rgba(0,0,0,0.5)] backdrop-blur-xl">
          <img
            src="/logo.svg"
            alt="MH Portfolio"
            className="h-12 w-auto max-w-[180px] object-contain drop-shadow-[0_0_20px_rgba(34,211,238,0.35)]"
          />
          <p className="mt-4 text-xs font-medium uppercase tracking-[0.22em] text-cyan-200/80">
            Full-Stack Engineer
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-[440px]">
      <div
        aria-hidden="true"
        className="absolute -inset-6 rounded-full bg-gradient-to-tr from-blue-600/22 via-cyan-400/16 to-violet-600/22 blur-3xl"
      />

      <motion.div
        whileHover={{ y: -4 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className="relative overflow-hidden rounded-3xl border border-white/12 bg-[#0d1429]/80 shadow-[0_28px_80px_rgba(0,0,0,0.6)] backdrop-blur-xl"
      >
        {/* Terminal chrome */}
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#080d1d]/80 px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#94a3b8]">
            <Terminal className="h-3.5 w-3.5 text-cyan-300" strokeWidth={1.6} />
            developer.profile.js
          </span>
        </div>

        {/* Code snippet body */}
        <div className="space-y-3 p-6 font-mono text-[13px] leading-6">
          <div>
            <span className="text-violet-300">const</span>{" "}
            <span className="text-cyan-300">engineer</span>{" "}
            <span className="text-[#94a3b8]">=</span>{" "}
            <span className="text-[#f8fafc]">{"{"}</span>
          </div>
          <div className="pl-5">
            <span className="text-blue-300">name</span>
            <span className="text-[#94a3b8]">: </span>
            <span className="text-emerald-300">&quot;Mehmood Hassan&quot;</span>
            <span className="text-[#94a3b8]">,</span>
          </div>
          <div className="pl-5">
            <span className="text-blue-300">stack</span>
            <span className="text-[#94a3b8]">: </span>
            <span className="text-[#f8fafc]">[</span>
            <span className="text-amber-200">&quot;MERN&quot;</span>
            <span className="text-[#94a3b8]">, </span>
            <span className="text-amber-200">&quot;Python&quot;</span>
            <span className="text-[#94a3b8]">, </span>
            <span className="text-amber-200">&quot;FastAPI&quot;</span>
            <span className="text-[#f8fafc]">],</span>
          </div>
          <div className="pl-5">
            <span className="text-blue-300">focus</span>
            <span className="text-[#94a3b8]">: </span>
            <span className="text-emerald-300">&quot;Secure APIs &amp; Clean UI&quot;</span>
            <span className="text-[#94a3b8]">,</span>
          </div>
          <div className="pl-5">
            <span className="text-blue-300">shipping</span>
            <span className="text-[#94a3b8]">: </span>
            <span className="text-cyan-300">true</span>
          </div>
          <div>
            <span className="text-[#f8fafc]">{"};"}</span>
          </div>
        </div>

        {/* Integrated status strip */}
        <div className="grid grid-cols-3 divide-x divide-white/[0.08] border-t border-white/[0.08] bg-[#080d1d]/65 text-center">
          <div className="px-3 py-3.5">
            <p className="font-display text-sm font-bold text-[#f8fafc]">REST</p>
            <p className="text-[10px] text-[#94a3b8]">Express v5</p>
          </div>
          <div className="px-3 py-3.5">
            <p className="font-display text-sm font-bold text-cyan-300">RBAC</p>
            <p className="text-[10px] text-[#94a3b8]">Clerk Auth</p>
          </div>
          <div className="px-3 py-3.5">
            <p className="font-display text-sm font-bold text-violet-300">Cloud</p>
            <p className="text-[10px] text-[#94a3b8]">Cloudinary</p>
          </div>
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-[#0d1429]/85 px-4 py-1.5 text-xs font-medium text-emerald-300 shadow-lg backdrop-blur-md"
      >
        <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.7} />
        Production MERN Backend &amp; Frontend Live
      </motion.div>
    </div>
  );
}

export default PrismArtwork;
