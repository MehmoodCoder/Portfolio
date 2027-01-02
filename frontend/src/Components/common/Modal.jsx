import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

const SIZE_CLASSES = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
};

export function Modal({
  open,
  onClose,
  title,
  subtitle = "",
  size = "lg",
  offsetClass = "",
  children,
  footer = null,
}) {
  useEffect(() => {
    if (!open) return undefined;

    const handleKey = (event) => {
      if (event.key === "Escape") onClose?.();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={title || "Dialog"}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className={`fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-[#050713]/65 px-4 pb-6 pt-24 backdrop-blur-md transition-[padding] duration-300 sm:items-center sm:pt-24 ${offsetClass}`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className={`relative my-auto flex max-h-[calc(100vh-7.5rem)] w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0d1429]/95 shadow-[0_24px_80px_rgba(0,0,0,0.6)] backdrop-blur-xl ${SIZE_CLASSES[size] || SIZE_CLASSES.lg
              }`}
          >
            <div className="flex shrink-0 items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-4">
              <div className="min-w-0">
                <h2 className="truncate text-lg font-semibold text-[#f8fafc]">{title}</h2>
                {subtitle ? (
                  <p className="mt-0.5 truncate text-sm text-[#94a3b8]">{subtitle}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-[#cbd5e1] transition-colors hover:border-cyan-400/40 hover:bg-white/[0.08] hover:text-white"
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>

            <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overflow-x-hidden px-6 py-5">
              {children}
            </div>

            {footer ? (
              <div className="flex shrink-0 items-center justify-end gap-3 border-t border-white/[0.08] bg-[#080d1d]/90 px-6 py-3">
                {footer}
              </div>
            ) : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export default Modal;