import { Link, Navigate } from "react-router-dom";
import { SignIn, useAuth } from "@clerk/react";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { CLERK_APPEARANCE } from "../config/site.js";
import PrismBackground from "../Components/common/PrismBackground.jsx";
import GlassCard from "../Components/common/GlassCard.jsx";
import { BrandLogo } from "../Components/common/BrandIcons.jsx";
import Skeleton from "../Components/common/Skeleton.jsx";

const HAS_CLERK_KEY = Boolean(
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY &&
    import.meta.env.VITE_CLERK_PUBLISHABLE_KEY !== "pk_test_replace_me"
);

export function LoginPage() {
  const { isLoaded, isSignedIn } = useAuth();

  if (HAS_CLERK_KEY && !isLoaded) {
    return (
      <div className="relative flex min-h-screen w-full items-center justify-center overflow-x-hidden px-4 py-12">
        <PrismBackground />
        <GlassCard className="w-full max-w-md space-y-4 p-8">
          <Skeleton className="mx-auto h-12 w-12 rounded-2xl" />
          <Skeleton className="mx-auto h-6 w-48" />
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-10 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
        </GlassCard>
      </div>
    );
  }

  if (HAS_CLERK_KEY && isSignedIn) {
    return <Navigate to="/admin" replace />;
  }

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-x-hidden px-4 py-12">
      <PrismBackground />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <Link to="/" className="mb-4 inline-flex items-center">
            <BrandLogo />
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-200">
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.6} />
            Invite-Only Access
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#f8fafc]">
            Admin <span className="prism-text-gradient">Panel</span>
          </h1>
          <p className="mt-1.5 text-sm text-[#94a3b8]">
            Sign in with an authorized account to manage MH Portfolio. Public registration is disabled.
          </p>
        </div>

        {HAS_CLERK_KEY ? (
          <div className="flex justify-center">
            <SignIn
              routing="path"
              path="/login"
              fallbackRedirectUrl="/admin"
              appearance={CLERK_APPEARANCE}
            />
          </div>
        ) : (
          <GlassCard className="p-6 text-center text-sm text-[#cbd5e1]">
            Clerk authentication key is not configured. Set{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 text-cyan-300">
              VITE_CLERK_PUBLISHABLE_KEY
            </code>{" "}
            in <code className="rounded bg-white/10 px-1.5 py-0.5">frontend/.env</code>.
          </GlassCard>
        )}

        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-[#94a3b8] transition-colors hover:text-cyan-300"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
            Back to Portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
