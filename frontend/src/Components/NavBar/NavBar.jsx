import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Award,
  BookOpen,
  FolderKanban,
  Home,
  Lock,
  Mail,
  Menu,
  User,
  X,
} from "lucide-react";
import { NAV_LINKS } from "../../config/site.js";
import { BrandLogo } from "../common/BrandIcons.jsx";

const ICON_MAP = {
  "/": Home,
  "/about": User,
  "/projects": FolderKanban,
  "/certificates": Award,
  "/blog": BookOpen,
  "/contact": Mail,
};

export function NavBar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const isRouteActive = (to) =>
    to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);

  return (
    <header
      className={`fixed top-0 right-0 left-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "border-b border-cyan-300/15 bg-[#050713]/72 shadow-[0_10px_28px_rgba(0,0,0,0.38)] backdrop-blur-lg"
          : "border-b border-white/[0.06] bg-[#050713]/42 backdrop-blur-sm"
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link
          to="/"
          aria-label="MH Portfolio home"
          className="inline-flex w-78 shrink-0 items-center rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
        >
          <BrandLogo size="large" />
        </Link>

        {/* Desktop links — subtle active indicator (not a heavy button) */}
        <div className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((item) => {
            const Icon = ICON_MAP[item.to] || Home;
            const active = isRouteActive(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={`relative inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-200 ${
                  active ? "text-cyan-100" : "text-[#cbd5e1] hover:text-white"
                }`}
              >
                {active ? (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    className="pointer-events-none absolute right-2.5 bottom-0.5 left-2.5 h-[2px] rounded-full bg-gradient-to-r from-cyan-400/30 via-cyan-300 to-emerald-300/60 shadow-[0_0_10px_rgba(34,211,238,0.65)]"
                  />
                ) : null}
                <Icon
                  className={`h-4 w-4 transition-colors ${
                    active ? "text-cyan-300" : "text-[#94a3b8]"
                  }`}
                  strokeWidth={1.6}
                />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <Link
            to="/login"
            className="ml-2 inline-flex shrink-0 items-center gap-2 rounded-full border border-emerald-400/35 bg-gradient-to-r from-cyan-500/15 via-[#0b1628]/80 to-emerald-500/15 px-4 py-2 text-sm font-medium text-cyan-50 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_0_18px_rgba(16,185,129,0.14)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-300/65 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_0_24px_rgba(34,211,238,0.25)]"
          >
            <Lock className="h-4 w-4 text-emerald-300" strokeWidth={1.7} />
            <span>Admin Panel</span>
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[#f8fafc] transition-colors hover:border-cyan-400/40 hover:bg-white/[0.09] lg:hidden"
        >
          <motion.div
            initial={false}
            animate={{ rotate: menuOpen ? 180 : 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
          >
            {menuOpen ? (
              <X className="h-5 w-5" strokeWidth={1.6} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.6} />
            )}
          </motion.div>
        </button>
      </nav>

      {/* Mobile frosted drawer */}
      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            initial={{ opacity: 0, x: "-100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "-100%" }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-50 overflow-hidden border-b border-white/[0.08] bg-[#080d1d]/88 backdrop-blur-xl lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1.5 px-4 py-4 sm:px-6">
              {NAV_LINKS.map((item, idx) => {
                const Icon = ICON_MAP[item.to] || Home;
                return (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: idx * 0.03 }}
                  >
                    <NavLink
                      to={item.to}
                      end={item.to === "/"}
                      onClick={() => setMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                          isActive
                            ? "border-cyan-300/30 bg-cyan-400/10 text-cyan-100"
                            : "border-transparent text-[#cbd5e1] hover:border-white/10 hover:bg-white/[0.05] hover:text-white"
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 text-cyan-300" strokeWidth={1.6} />
                      <span>{item.label}</span>
                    </NavLink>
                  </motion.div>
                );
              })}

              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: NAV_LINKS.length * 0.03 }}
              >
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-emerald-400/35 bg-gradient-to-r from-cyan-500/15 via-[#0b1628]/85 to-emerald-500/15 px-4 py-2.5 text-sm font-medium text-cyan-50 backdrop-blur-md transition-all duration-200 hover:border-cyan-300/60"
                >
                  <Lock className="h-4 w-4 text-emerald-300" strokeWidth={1.7} />
                  <span>Admin Panel</span>
                </Link>
              </motion.div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}

export default NavBar;