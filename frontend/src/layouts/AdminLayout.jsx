
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, Navigate, NavLink, Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { UserButton, useAuth, useClerk, useUser } from "@clerk/react";
import {
  Award,
  BookOpen,
  Briefcase,
  FileUser,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { adminApi, extractApiError, registerAuthTokenGetter } from "../services/api.js";
import { CLERK_APPEARANCE } from "../config/site.js";
import PrismBackground from "../Components/common/PrismBackground.jsx";
import GlassCard from "../Components/common/GlassCard.jsx";
import Skeleton from "../Components/common/Skeleton.jsx";
import { BrandLogo } from "../Components/common/BrandIcons.jsx";

const SHARED_NAV = [
  { label: "Overview", to: "/admin", icon: LayoutDashboard, end: true },
  { label: "Projects", to: "/admin/projects", icon: FolderKanban },
  { label: "Certificates", to: "/admin/certificates", icon: Award },
  { label: "Experience", to: "/admin/experience", icon: Briefcase },
  { label: "Blog", to: "/admin/blog", icon: BookOpen },
  { label: "Resume", to: "/admin/resume", icon: FileUser },
];

const OWNER_NAV = [
  { label: "Approvals", to: "/admin/approvals", icon: ShieldCheck },
  { label: "Users", to: "/admin/users", icon: Users },
  { label: "Settings", to: "/admin/setting", icon: Settings },
];

function NavLinkItem({ item, isMobile, collapsed }) {
  const Icon = item.icon;
  const showLabel = isMobile || !collapsed;
  return (
    <NavLink
      to={item.to}
      end={item.end}
      title={!showLabel ? item.label : undefined}
      className={({ isActive }) =>
        `group flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm font-medium transition-all duration-200 ${showLabel ? "justify-start" : "justify-center"
        } ${isActive
          ? "border-cyan-400/45 bg-gradient-to-r from-blue-600/35 to-cyan-500/20 text-white shadow-[0_0_18px_rgba(34,211,238,0.18)]"
          : "border-transparent text-[#94a3b8] hover:border-white/10 hover:bg-white/[0.05] hover:text-white"
        }`
      }
    >
      <Icon className="h-5 w-5 shrink-0" strokeWidth={1.6} />
      {showLabel ? <span className="truncate">{item.label}</span> : null}
    </NavLink>
  );
}

function AdminCursorSpotlight() {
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
  );
}

export function AdminLayout() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const { signOut } = useClerk();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authState, setAuthState] = useState({
    checking: true,
    authorized: false,
    isOwner: false,
    error: "",
  });

  const verifyAccess = useCallback(async () => {
    setAuthState((prev) => ({ ...prev, checking: true, error: "" }));
    try {
      registerAuthTokenGetter(() => getToken());
      const { data } = await adminApi.getOverview({ page: 1, limit: 1 });
      const roleIsOwner =
        user?.publicMetadata?.role === "owner" ||
        data?.metrics?.pendingApprovals !== undefined;
      setAuthState({
        checking: false,
        authorized: true,
        isOwner: roleIsOwner,
        error: "",
      });
    } catch (err) {
      setAuthState({
        checking: false,
        authorized: false,
        isOwner: false,
        error: extractApiError(err, "Your account is not authorized for admin access."),
      });
    }
  }, [getToken, user?.publicMetadata?.role]);

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      verifyAccess();
    }
  }, [isLoaded, isSignedIn, verifyAccess]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  if (!isLoaded) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-[#050713] p-6">
        <PrismBackground />
        <AdminCursorSpotlight />
        <GlassCard className="w-full max-w-md space-y-4 p-8">
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </GlassCard>
      </div>
    );
  }

  if (!isSignedIn) {
    return <Navigate to="/login" replace />;
  }

  if (authState.checking) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-[#050713] p-6">
        <PrismBackground />
        <AdminCursorSpotlight />
        <GlassCard className="w-full max-w-md space-y-4 p-8">
          <Skeleton className="mx-auto h-10 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </GlassCard>
      </div>
    );
  }

  if (!authState.authorized) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-[#050713] p-6">
        <PrismBackground />
        <AdminCursorSpotlight />
        <GlassCard className="w-full max-w-lg space-y-5 p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/35 bg-rose-500/10 text-rose-300">
            <ShieldAlert className="h-6 w-6" strokeWidth={1.6} />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#f8fafc]">
            Access Restricted
          </h1>
          <p className="text-sm text-[#94a3b8]">{authState.error}</p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/"
              className="rounded-full border border-white/15 bg-white/[0.05] px-5 py-2 text-sm font-medium text-[#f8fafc] hover:bg-white/[0.1]"
            >
              Return Home
            </Link>
            <button
              type="button"
              onClick={() => signOut({ redirectUrl: "/" })}
              className="inline-flex items-center gap-2 rounded-full border border-rose-400/40 bg-rose-500/15 px-5 py-2 text-sm font-medium text-rose-200 hover:bg-rose-500/25"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.6} />
              Sign Out
            </button>
          </div>
        </GlassCard>
      </div>
    );
  }

  const renderNavLinks = (isMobile = false) => (
    <nav
      aria-label="Admin navigation"
      className="scrollbar-hide flex-1 space-y-1.5 overflow-y-auto overflow-x-hidden px-2.5 py-4"
    >
      {SHARED_NAV.map((item) => (
        <NavLinkItem key={item.to} item={item} isMobile={isMobile} collapsed={collapsed} />
      ))}
      {authState.isOwner && (
        <>
          {!isMobile && collapsed ? (
            <div
              role="separator"
              aria-hidden="true"
              className="my-3 flex items-center justify-center px-2"
            >
              <span className="h-px flex-1 bg-white/15" />
              <span className="mx-1.5 h-1.5 w-1.5 rounded-full bg-cyan-300/70" />
              <span className="h-px flex-1 bg-white/15" />
            </div>
          ) : (
            <div className="flex justify-start px-3 pt-4 pb-2">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#64748b]">
                Owner Routes
              </p>
            </div>
          )}
          {OWNER_NAV.map((item) => (
            <NavLinkItem key={item.to} item={item} isMobile={isMobile} collapsed={collapsed} />
          ))}
        </>
      )}
    </nav>
  );

  return (
    <div className="relative flex min-h-screen w-full overflow-x-hidden bg-[#050713] text-[#f8fafc]">
      <PrismBackground />
      <AdminCursorSpotlight />

      <aside
        className={`fixed top-0 bottom-0 left-0 z-30 hidden shrink-0 flex-col overflow-hidden border-r border-white/[0.08] bg-[#080d1d]/85 backdrop-blur-xl transition-[width] duration-300 lg:flex ${collapsed ? "w-[68px]" : "w-[240px]"
          }`}
      >
        <div
          className={`flex h-16 items-center border-b border-white/[0.08] px-3 ${collapsed ? "justify-center" : "justify-between"
            }`}
        >
          <Link to="/" className="inline-flex min-w-0 items-center" title="Back to Portfolio">
            {collapsed ? (
              <img src="/favicon.ico" alt="Home" className="h-8 w-8 rounded-lg" />
            ) : (
              <BrandLogo compact={collapsed} />
            )}
          </Link>
          {!collapsed ? (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#cbd5e1] hover:border-cyan-400/40 hover:text-white"
            >
              <PanelLeftClose className="h-4 w-4" strokeWidth={1.6} />
            </button>
          ) : null}
        </div>

        {collapsed ? (
          <div className="flex justify-center pt-3">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="Expand sidebar"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#cbd5e1] hover:border-cyan-400/40 hover:text-white"
            >
              <PanelLeftOpen className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </div>
        ) : null}

        {renderNavLinks(false)}

        <div className="border-t border-white/[0.08] p-3">
          <div
            className={`flex items-center ${collapsed ? "justify-center" : "justify-between gap-3"
              }`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <UserButton appearance={CLERK_APPEARANCE} />
              {!collapsed ? (
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[#f8fafc]">
                    {user?.fullName || user?.firstName || "Account"}
                  </p>
                  <p className="truncate text-[10px] uppercase tracking-wider text-cyan-300">
                    {authState.isOwner ? "owner" : "admin"}
                  </p>
                </div>
              ) : null}
            </div>

            {!collapsed ? (
              <button
                type="button"
                onClick={() => signOut({ redirectUrl: "/" })}
                title="Sign out"
                aria-label="Sign out"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#cbd5e1] transition-colors hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.6} />
              </button>
            ) : null}
          </div>
        </div>
      </aside>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 z-50 bg-[#050713]/60 backdrop-blur-md lg:hidden"
          >
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="flex h-full w-[264px] flex-col overflow-hidden border-r border-white/10 bg-[#080d1d]/95 backdrop-blur-xl"
            >
              <div className="flex h-16 items-center justify-between border-b border-white/[0.08] px-4">
                <Link to="/" onClick={() => setMobileOpen(false)}>
                  <BrandLogo />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close admin menu"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#cbd5e1]"
                >
                  <X className="h-4 w-4" strokeWidth={1.6} />
                </button>
              </div>
              {renderNavLinks(true)}
              <div className="flex items-center justify-between border-t border-white/[0.08] p-4">
                <div className="flex items-center gap-2.5">
                  <UserButton appearance={CLERK_APPEARANCE} />
                  <span className="text-xs font-medium uppercase tracking-wider text-cyan-300">
                    {authState.isOwner ? "owner" : "admin"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => signOut({ redirectUrl: "/" })}
                  aria-label="Sign out"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#cbd5e1] hover:border-rose-400/40 hover:text-rose-200"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.6} />
                </button>
              </div>
            </motion.aside>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div
        className={`flex min-w-0 flex-1 flex-col transition-[margin] duration-300 ${collapsed ? "lg:ml-[68px]" : "lg:ml-[240px]"
          }`}
      >
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-white/[0.08] bg-[#050713]/80 px-4 backdrop-blur-xl lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open admin menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[#f8fafc]"
          >
            <Menu className="h-5 w-5" strokeWidth={1.6} />
          </button>
          <div className="flex flex-1 justify-center">
            <BrandLogo />
          </div>
          <div className="flex shrink-0">
            <UserButton appearance={CLERK_APPEARANCE} />
          </div>
        </header>

        <main className="relative z-10 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet
              context={{
                isOwner: authState.isOwner,
                role: authState.isOwner ? "owner" : "admin",
                sidebarCollapsed: collapsed,
              }}
            />
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
