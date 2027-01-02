import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, Copy, Download } from "lucide-react";
import { NAV_LINKS, SOCIAL_LINKS } from "../../config/site.js";
import { BrandLogo, GmailIcon, SocialIcon, WhatsAppIcon } from "../common/BrandIcons.jsx";
import { useInstallPrompt } from "../../hooks/useInstallPrompt.js";

const CONTACT_EMAIL = "mehmood.mh56@gmail.com";
const WHATSAPP_DISPLAY = "0333-4095340";
const WHATSAPP_URL = "https://wa.me/923334095340";

const Footer = () => {
  const { canPrompt, isInstalled, supportsNativeInstall, promptInstall } =
    useInstallPrompt();
  const [copiedKey, setCopiedKey] = useState("");

  const handleCopy = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(""), 2000);
    } catch {
      setCopiedKey("");
    }
  };

  return (
    <motion.footer
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-10 mt-auto border-t border-white/[0.08] bg-[#080d1d]/85 px-4 pb-6 pt-10 text-[#f8fafc] backdrop-blur-xl sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl">
        {/* Clean 3-column developer footer: Brand | Navigation | Direct Contact + Install */}
        <div className="grid gap-10 pb-8 md:grid-cols-[1.2fr_0.65fr_1.15fr] md:items-start">
          {/* Left: Brand logo (harmonized prism glow), bio, icon-only socials */}
          <div className="space-y-4">
            <Link to="/" aria-label="MH Portfolio home" className="inline-flex items-center">
              <BrandLogo />
            </Link>
            <p className="max-w-sm text-sm leading-6 text-[#94a3b8]">
              Full-stack MERN developer focused on secure DSA, Full Stack Development, Java and SQL along with my educational background and reliable cloud deployments.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.key}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={item.label}
                  title={item.label}
                  className={`flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_8px_18px_rgba(0,0,0,0.35)] ${item.hoverClass}`}
                >
                  <SocialIcon name={item.key} className={`h-4 w-4 ${item.colorClass}`} />
                </a>
              ))}
            </div>

            {/* PWA Install aligned to same width group */}
            <div className="pt-1 hide">
              {isInstalled ? (
                <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-2 py-2 text-xs font-medium text-emerald-300">
                  <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                  App Installed
                </span>
              ) : supportsNativeInstall ? (
                <install type="default">Install App</install>
              ) : (
                <button
                  type="button"
                  onClick={promptInstall}
                  disabled={!canPrompt}
                  title={
                    canPrompt
                      ? "Install MH Portfolio as an app"
                      : "Use your browser menu to install this app"
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-xs font-medium text-[#e2e8f0] transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-400/45 hover:bg-gradient-to-r hover:from-blue-500/15 hover:via-cyan-500/15 hover:to-violet-500/15 hover:text-white disabled:cursor-default disabled:opacity-65 disabled:hover:translate-y-0"
                >
                  <Download className="h-3.5 w-3.5 text-cyan-300" strokeWidth={1.6} />
                  Install MH Portfolio App
                </button>
              )}
            </div>
          </div>

          {/* Center: Vertical navigation stack on desktop */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#94a3b8]">
              Navigation
            </p>
            <nav aria-label="Footer navigation" className="grid grid-cols-2 gap-x-6 gap-y-2 md:grid-cols-1">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="w-fit text-sm text-[#cbd5e1] transition-all duration-200 hover:translate-x-1 hover:text-cyan-300"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Right: Aligned Gmail (+ Copy), WhatsApp (+ Copy), and PWA Install */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#94a3b8]">
              Direct Contact
            </p>

            <div className="flex flex-col gap-2.5">
              {/* Gmail row */}
              <div className="flex w-full max-w-sm items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0d1429]/75 py-2 pl-3.5 pr-2 transition-colors hover:border-blue-400/40">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="inline-flex min-w-0 items-center gap-2.5 text-sm font-medium text-[#e2e8f0] transition-colors hover:text-white"
                >
                  <GmailIcon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{CONTACT_EMAIL}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy("email", CONTACT_EMAIL)}
                  aria-label="Copy email address"
                  className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-all ${copiedKey === "email"
                    ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                    : "border-white/10 bg-white/[0.04] text-[#cbd5e1] hover:border-cyan-400/45 hover:text-white"
                    }`}
                >
                  {copiedKey === "email" ? (
                    <>
                      <Check className="h-3 w-3" strokeWidth={1.8} />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" strokeWidth={1.6} />
                      Copy
                    </>
                  )}
                </button>
              </div>

              {/* WhatsApp row — balanced width with Copy button */}
              <div className="flex w-full max-w-sm items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0d1429]/75 py-2 pl-3.5 pr-2 transition-colors hover:border-[#25D366]/50">
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-w-0 items-center gap-2.5 text-sm font-medium text-[#e2e8f0] transition-colors hover:text-[#25D366]"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0 text-[#25D366]" />
                  <span className="truncate">{WHATSAPP_DISPLAY}</span>
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy("whatsapp", WHATSAPP_DISPLAY)}
                  aria-label="Copy WhatsApp number"
                  className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-all ${copiedKey === "whatsapp"
                    ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                    : "border-white/10 bg-white/[0.04] text-[#cbd5e1] hover:border-[#25D366]/50 hover:text-white"
                    }`}
                >
                  {copiedKey === "whatsapp" ? (
                    <>
                      <Check className="h-3 w-3" strokeWidth={1.8} />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" strokeWidth={1.6} />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Slim bottom copyright bar */}
        <div className="border-t border-white/[0.06] pt-5 text-center text-xs text-[#64748b] sm:text-left">
          © {new Date().getFullYear()} Mehmood Hassan · MH Portfolio. All rights reserved.
        </div>
      </div>
    </motion.footer>
  );
};

export default Footer;
