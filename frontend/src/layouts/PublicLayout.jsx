import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import PrismBackground from "../Components/common/PrismBackground.jsx";
import NavBar from "../Components/NavBar/NavBar.jsx";
import Footer from "../Components/Footer/Footer.jsx";
import ResumeFab from "../Components/common/ResumeFab.jsx";

export function PublicLayout() {
  const location = useLocation();
  const spotlightRef = useRef(null);

  useEffect(() => {
    const el = spotlightRef.current;
    if (!el || typeof window === "undefined") return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    if (reducedMotion || coarsePointer) return;

    let rafId = null;
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 3;
    let currentX = targetX;
    let currentY = targetY;
    let active = false;

    const render = () => {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      el.style.transform = `translate3d(${currentX - 260}px, ${currentY - 260}px, 0)`;
      el.style.opacity = active ? "1" : "0";

      const dist = Math.hypot(targetX - currentX, targetY - currentY);
      if (active || dist > 0.5) {
        rafId = window.requestAnimationFrame(render);
      } else {
        rafId = null;
      }
    };

    const schedule = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      targetX = e.clientX;
      targetY = e.clientY;
      active = true;
      schedule();
    };

    const onPointerLeave = () => {
      active = false;
      schedule();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-[#050713] text-[#f8fafc]">
      <PrismBackground />

      {/* Subtle Midnight Prism cursor glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
      >
        <div
          ref={spotlightRef}
          className="h-[520px] w-[520px] rounded-full opacity-0 transition-opacity duration-300 will-change-transform"
          style={{
            background:
              "radial-gradient(circle, rgba(34,211,238,0.16) 0%, rgba(56,189,248,0.08) 38%, rgba(5,7,19,0) 72%)",
            filter: "blur(24px)",
          }}
        />
      </div>

      <NavBar />
      <main className="relative z-10 w-full flex-1 overflow-x-hidden pt-20 sm:pt-[76px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="w-full"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <ResumeFab />
    </div>
  );
}

export default PublicLayout;