import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Code2,
  Compass,
  Database,
  ExternalLink,
  FileText,
  FolderKanban,
  GraduationCap,
  Layers,
  Rocket,
  Search,
  Sparkles,
} from "lucide-react";
import { publicApi } from "../services/api.js";
import TypingEffect from "../Components/Effect/TypingEffect.jsx";
import PrismArtwork from "../Components/common/PrismArtwork.jsx";
import GlassCard from "../Components/common/GlassCard.jsx";
import { CardSkeleton, Skeleton } from "../Components/common/Skeleton.jsx";
import EmptyState from "../Components/common/EmptyState.jsx";
import ProjectCard from "../Components/Projects/ProjectCard.jsx";
import { TECH_STACK_ITEMS } from "../config/techStack.jsx";
import { formatDate } from "../utils/format.js";

const HERO_ROLES = [
  "Full-Stack MERN Developer",
  "Learning Java & SQL in DAE Software Diploma",
  "Building Digital Products",
];

const HERO_TAGS = [
  {
    id: "shipping",
    label: "Product Craft",
    note: "Turning ambitious concepts into responsive, dependable web experiences.",
  },
  {
    id: "foundations",
    label: "Core Foundations",
    note: "Grounded in object-oriented Java, relational schemas, and clean APIs.",
  },
  {
    id: "motion",
    label: "Kinetic Interfaces",
    note: "Fluid transitions, tactile depth, and interfaces that feel alive on scroll.",
  },
];

const MODES = [
  {
    id: "mern",
    label: "01 / Full MERN Stack",
    icon: Code2,
    headline: "End-to-end web applications built to scale",
    detail:
      "From expressive client interfaces to resilient server routes and cloud persistence, every layer stays fast, cohesive, and maintainable.",
    metrics: ["Client Apps", "REST Services", "Cloud Storage"],
  },
  {
    id: "diploma",
    label: "02 / DAE Software Diploma (Java & SQL)",
    icon: GraduationCap,
    headline: "Structured diploma training in Java and SQL",
    detail:
      "Developing strong object-oriented habits in Java alongside normalized tables, joins, and dependable query design in SQL.",
    metrics: ["Java OOP", "Relational SQL", "Diploma Track"],
  },
  {
    id: "data",
    label: "03 / Systems & Data Flow",
    icon: Database,
    headline: "Predictable state, clean contracts, zero friction",
    detail:
      "Careful payload validation, resilient error boundaries, and smooth navigation so users never hit dead ends.",
    metrics: ["Schema Design", "Auth Flows", "Fast Delivery"],
  },
];

const WORKFLOW_STEPS = [
  {
    num: "01",
    title: "DISCOVER",
    subtitle: "Goals, users and scope",
    badge: "BRIEF",
    icon: Search,
    summary:
      "Audit the real problem, map user flows, and lock clear scope before writing production code.",
  },
  {
    num: "02",
    title: "DIRECTION",
    subtitle: "Flows, schemas and UI",
    badge: "BLUEPRINT",
    icon: Compass,
    summary:
      "Shape wireframes, liquid-glass components, API contracts, and database models in one blueprint.",
  },
  {
    num: "03",
    title: "DEVELOP",
    subtitle: "Build, test and refine",
    badge: "WORKING BUILD",
    icon: Layers,
    summary:
      "Implement full-stack features iteratively with regression checks, responsive audits, and clean state.",
  },
  {
    num: "04",
    title: "DELIVER",
    subtitle: "Launch, monitor and support",
    badge: "LIVE",
    icon: Rocket,
    summary:
      "Ship to production with environment verification, fast assets, and post-launch improvements.",
  },
];

const SCROLL_CARD_VARIANTS = {
  hidden: (idx) => ({
    opacity: 0,
    y: 24,
    x: idx % 2 === 0 ? -18 : 18,
  }),
  visible: (idx) => ({
    opacity: 1,
    y: 0,
    x: 0,
    transition: {
      duration: 0.42,
      delay: Math.min(idx * 0.06, 0.24),
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

function getCertMedia(cert) {
  const attachments = Array.isArray(cert?.attachments) ? cert.attachments : [];
  const imageItem = attachments.find(
    (a) => a?.resourceType === "image" || /\.(png|jpe?g|webp)$/i.test(a?.url || "")
  );
  const pdfItem = attachments.find(
    (a) =>
      a?.mimeType === "application/pdf" ||
      a?.format === "pdf" ||
      /\.pdf($|\?)/i.test(a?.url || cert?.fileUrl || cert?.pdfUrl || "")
  );

  const rawUrl = cert?.imageUrl || cert?.thumbnail || imageItem?.url || "";
  const pdfUrl = cert?.pdfUrl || cert?.fileUrl || pdfItem?.url || "";

  const cloudinaryPdfThumb =
    !rawUrl && pdfUrl.includes("/res.cloudinary.com/") && pdfUrl.includes("/upload/")
      ? pdfUrl
        .replace("/upload/", "/upload/pg_1,w_640,h_360,c_fill,f_jpg/")
        .replace(/\.pdf(\?.*)?$/i, ".jpg")
      : "";

  return {
    previewUrl: rawUrl || cloudinaryPdfThumb || "",
    pdfUrl,
    isPdf: Boolean(pdfUrl),
  };
}

function getBlogCover(post) {
  const attachments = Array.isArray(post?.attachments) ? post.attachments : [];
  const img = attachments.find(
    (a) => a?.resourceType === "image" || /\.(png|jpe?g|webp)$/i.test(a?.url || "")
  );
  return post?.coverImage || post?.imageUrl || post?.thumbnail || img?.url || "";
}

function getBlogLongText(post) {
  const raw =
    post?.excerpt ||
    post?.summary ||
    post?.description ||
    post?.content ||
    "";
  const cleaned = String(raw).replace(/\s+/g, " ").trim();
  if (cleaned.length >= 180) return cleaned;

  const fallback =
    "An in-depth walkthrough of practical design choices, data modeling trade-offs, request lifecycles, and real-world lessons captured while shipping software.";
  return cleaned ? `${cleaned} ${fallback}` : fallback;
}

function getReadTime(post) {
  const text = String(post?.content || post?.excerpt || post?.summary || "");
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(3, Math.ceil(words / 180) || 4);
  return `${mins} min read`;
}

const liquidCardClass =
  "group relative flex h-full flex-col overflow-hidden rounded-[30px] border border-sky-200/25 bg-[linear-gradient(155deg,rgba(255,255,255,0.14),rgba(13,25,54,0.78)_45%,rgba(5,9,22,0.94))] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_22px_55px_rgba(2,6,23,0.7)] backdrop-blur-2xl transition-all duration-300 hover:-translate-y-2 hover:scale-[1.01] hover:border-cyan-300/55 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.42),0_28px_70px_rgba(34,211,238,0.24)]";

const Home = () => {
  const [homeData, setHomeData] = useState(null);
  const [counts, setCounts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeMode, setActiveMode] = useState(MODES[0].id);
  const [selectedTag, setSelectedTag] = useState(HERO_TAGS[0]);
  const [activeStep, setActiveStep] = useState(WORKFLOW_STEPS[0].num);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 210,
    damping: 30,
    restDelta: 0.001,
  });

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const artworkY = useTransform(heroScroll, [0, 1], [0, 64]);
  const artworkRotate = useTransform(heroScroll, [0, 1], [0, -5]);

  const fetchHome = useCallback(async () => {
    setLoading(true);
    try {
      const { data, meta } = await publicApi.getHome();
      setHomeData(data || null);
      setCounts(meta?.counts || null);
    } catch {
      setHomeData(null);
      setCounts(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHome();
  }, [fetchHome]);

  const projects = Array.isArray(homeData?.projects) ? homeData.projects : [];
  const certificates = Array.isArray(homeData?.certificates) ? homeData.certificates : [];
  const blogs = Array.isArray(homeData?.blogs) ? homeData.blogs : [];

  const currentMode = MODES.find((m) => m.id === activeMode) || MODES[0];
  const ModeIcon = currentMode.icon;
  const currentStep = WORKFLOW_STEPS.find((s) => s.num === activeStep) || WORKFLOW_STEPS[0];

  const stats = [
    {
      label: "Projects",
      value: counts?.projects ?? projects.length,
      icon: FolderKanban,
      to: "/projects",
    },
    {
      label: "Certificates",
      value: counts?.certificates ?? certificates.length,
      icon: Award,
      to: "/certificates",
    },
    {
      label: "Experience",
      value: counts?.experience ?? (homeData?.experience?.length || 0),
      icon: Briefcase,
      to: "/about",
    },
    {
      label: "Articles",
      value: counts?.blogs ?? blogs.length,
      icon: BookOpen,
      to: "/blog",
    },
  ];

  const handleHeroMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 11, ry: px * 13 });
  };

  const resetHeroTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div className="relative mx-auto w-full max-w-7xl space-y-20 overflow-x-hidden px-4 pb-28 pt-6 sm:space-y-24 sm:px-6 sm:pt-12 lg:px-8">
      <motion.div
        style={{ scaleX }}
        aria-hidden="true"
        className="fixed left-0 right-0 top-0 z-40 h-[3px] origin-left bg-gradient-to-r from-cyan-300 via-sky-400 to-indigo-400 shadow-[0_0_16px_rgba(56,189,248,0.75)]"
      />

      {/* Hero */}
      <section
        ref={heroRef}
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={resetHeroTilt}
        className="relative flex flex-col-reverse items-center justify-between gap-10 rounded-[34px] border border-cyan-200/25 bg-[linear-gradient(145deg,rgba(255,255,255,0.12),rgba(11,21,48,0.88)_50%,rgba(5,9,22,0.96))] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_28px_90px_rgba(0,0,0,0.58)] backdrop-blur-2xl lg:flex-row lg:gap-14 lg:p-12"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl"
        />

        <div className="relative z-10 w-full min-w-0 max-w-2xl text-center lg:text-left">
          <div className="mb-5 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
            {HERO_TAGS.map((tag) => {
              const active = selectedTag.id === tag.id;
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 ${active
                      ? "border-cyan-300/65 bg-cyan-400/20 text-cyan-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_0_20px_rgba(34,211,238,0.28)]"
                      : "border-white/15 bg-white/[0.05] text-[#cbd5e1] hover:border-cyan-300/40 hover:text-white"
                    }`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                  {tag.label}
                </button>
              );
            })}
          </div>

          <h1 className="min-h-[112px] font-display text-4xl font-bold leading-[1.08] tracking-tight text-[#f8fafc] sm:min-h-[132px] sm:text-5xl lg:text-6xl">
            Mehmood Hassan
            <br />
            <TypingEffect phrases={HERO_ROLES} />
          </h1>

          <p className="mt-4 text-sm font-medium text-cyan-200/95 sm:text-base">
            {selectedTag.note}
          </p>

          <p className="mt-3 text-base leading-7 text-[#cbd5e1] sm:text-lg">
            Crafting dependable full-stack web software with disciplined engineering and thoughtful visual polish.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
            <Link
              to="/projects"
              className="prism-button-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-transform duration-200 hover:-translate-y-0.5"
            >
              View Projects
              <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
            </Link>
            <a
              href="#how-we-work"
              className="inline-flex items-center gap-2 rounded-full border border-cyan-200/25 bg-white/[0.07] px-6 py-3 text-sm font-semibold text-[#f8fafc] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-300/50 hover:bg-white/[0.14]"
            >
              How We Work
            </a>
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
            {TECH_STACK_ITEMS.slice(1, 7).map((item, i) => (
              <motion.span
                key={item.name}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: i * 0.05 }}
                whileHover={{ y: -4, scale: 1.04 }}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-[#cbd5e1] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-md"
              >
                <span className="h-4 w-4 [&>svg]:h-4 [&>svg]:w-4">{item.svg}</span>
                {item.name}
              </motion.span>
            ))}
          </div>
        </div>

        <motion.div
          style={{
            y: artworkY,
            rotate: artworkRotate,
            rotateX: tilt.rx,
            rotateY: tilt.ry,
            transformPerspective: 900,
          }}
          transition={{ type: "spring", stiffness: 180, damping: 20 }}
          className="relative z-10 w-full min-w-0 max-w-[430px]"
        >
          <PrismArtwork />
        </motion.div>
      </section>

      {/* Interactive Focus Tabs */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.18 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-4"
      >
        <div className="flex flex-wrap gap-2">
          {MODES.map((mode) => {
            const Icon = mode.icon;
            const active = mode.id === activeMode;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setActiveMode(mode.id)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 sm:text-sm ${active
                    ? "border-cyan-300/65 bg-cyan-400/20 text-cyan-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.34),0_0_24px_rgba(34,211,238,0.22)]"
                    : "border-white/15 bg-white/[0.04] text-[#94a3b8] hover:border-cyan-300/40 hover:text-white"
                  }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.7} />
                {mode.label}
              </button>
            );
          })}
        </div>

        <motion.div
          key={currentMode.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <GlassCard className="grid grid-cols-1 items-center gap-6 rounded-[30px] border-sky-200/25 bg-[linear-gradient(145deg,rgba(255,255,255,0.12),rgba(8,14,34,0.9))] p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.24)] backdrop-blur-2xl sm:p-8 lg:grid-cols-[1.4fr_1fr]">
            <div className="min-w-0 space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
                <ModeIcon className="h-4 w-4" />
                {currentMode.label}
              </div>
              <h2 className="font-display text-2xl font-bold text-[#f8fafc] sm:text-3xl">
                {currentMode.headline}
              </h2>
              <p className="text-sm leading-7 text-[#cbd5e1] sm:text-base">
                {currentMode.detail}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 lg:justify-end">
              {currentMode.metrics.map((metric) => (
                <span
                  key={metric}
                  className="rounded-2xl border border-cyan-200/25 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-cyan-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] transition-transform duration-200 hover:-translate-y-0.5"
                >
                  {metric}
                </span>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </motion.section>

      {/* Projects */}
      <section className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300">
              Featured Work
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-[#f8fafc]">
              Selected Projects
            </h2>
          </div>
          <Link
            to="/projects"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-cyan-300 transition-all hover:gap-2 hover:text-cyan-200"
          >
            All Projects
            <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
          </Link>
        </div>

        {loading ? (
          <CardSkeleton count={3} />
        ) : projects.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title="No projects published yet"
            description="No projects published yet, check back soon."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, idx) => (
              <motion.div
                key={project._id || project.slug}
                custom={idx}
                variants={SCROLL_CARD_VARIANTS}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: false, amount: 0.16 }}
                className="h-full min-w-0"
              >
                <ProjectCard project={project} />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Certificates Row */}
      {!loading && certificates.length > 0 ? (
        <section className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-sky-300">
                Credentials
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold text-[#f8fafc]">
                Latest Certificates
              </h2>
            </div>
            <Link
              to="/certificates"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-cyan-300 transition-all hover:gap-2 hover:text-cyan-200"
            >
              All Certificates
              <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {certificates.slice(0, 3).map((cert, idx) => {
              const { previewUrl, pdfUrl, isPdf } = getCertMedia(cert);
              return (
                <motion.div
                  key={cert._id}
                  custom={idx}
                  variants={SCROLL_CARD_VARIANTS}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: false, amount: 0.16 }}
                  className="h-full min-w-0"
                >
                  <div className={liquidCardClass}>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-14 -top-14 h-36 w-36 rounded-full bg-cyan-400/20 blur-2xl transition-transform duration-500 group-hover:scale-125"
                    />
                    <div className="relative aspect-video w-full overflow-hidden border-b border-sky-200/15 bg-[#070d1f]/80">
                      {previewUrl ? (
                        <img
                          src={previewUrl}
                          alt={cert.title}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-sky-500/20 via-transparent to-indigo-500/20 text-cyan-200">
                          <Award className="h-10 w-10" strokeWidth={1.4} />
                          <span className="mt-2 text-xs font-medium text-[#cbd5e1]">
                            {isPdf ? "PDF Certificate" : cert.issuer}
                          </span>
                        </div>
                      )}

                      {isPdf ? (
                        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-cyan-200/40 bg-[#060b1b]/80 px-2.5 py-1 text-[11px] font-semibold text-cyan-200 backdrop-blur-md">
                          <FileText className="h-3 w-3" strokeWidth={1.7} />
                          PDF
                        </span>
                      ) : null}
                    </div>

                    <div className="relative flex flex-1 flex-col p-5">
                      <div className="flex-1">
                        <h3 className="truncate font-display text-lg font-semibold text-[#f8fafc] transition-colors group-hover:text-cyan-200">
                          {cert.title}
                        </h3>
                        <p className="mt-1 truncate text-xs text-[#94a3b8]">
                          {cert.issuer}
                          {cert.issueDate ? ` · ${cert.issueDate}` : ""}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-sky-200/15 pt-4">
                        {pdfUrl ? (
                          <a
                            href={pdfUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-xs font-medium text-[#e2e8f0] transition-colors hover:border-cyan-300/45 hover:text-cyan-200"
                          >
                            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.6} />
                            Open PDF
                          </a>
                        ) : (
                          <span className="text-xs text-[#64748b]">Verified</span>
                        )}

                        <Link
                          to={`/certificates/${cert._id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 transition-all hover:gap-2 hover:text-cyan-200"
                        >
                          View Details
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Blogs Row */}
      {!loading && blogs.length > 0 ? (
        <section className="space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-indigo-300">
                Writing
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold text-[#f8fafc]">
                Latest Articles
              </h2>
            </div>
            <Link
              to="/blog"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-cyan-300 transition-all hover:gap-2 hover:text-cyan-200"
            >
              All Articles
              <ArrowRight className="h-4 w-4" strokeWidth={1.7} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {blogs.slice(0, 3).map((post, idx) => {
              const cover = getBlogCover(post);
              const longExcerpt = getBlogLongText(post);
              return (
                <motion.div
                  key={post._id || post.slug}
                  custom={idx}
                  variants={SCROLL_CARD_VARIANTS}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: false, amount: 0.16 }}
                  className="h-full min-w-0"
                >
                  <div className={liquidCardClass}>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-12 -left-12 h-36 w-36 rounded-full bg-indigo-400/20 blur-2xl transition-transform duration-500 group-hover:scale-125"
                    />
                    {cover ? (
                      <div className="relative aspect-video w-full overflow-hidden border-b border-sky-200/15 bg-[#070d1f]/80">
                        <img
                          src={cover}
                          alt={post.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                    ) : null}

                    <div className="relative flex flex-1 flex-col p-5">
                      <div className="flex-1">
                        <div className="flex items-center justify-between gap-2 text-xs text-[#94a3b8]">
                          <span>{formatDate(post.createdAt)}</span>
                          <span className="rounded-full border border-cyan-200/30 bg-white/[0.06] px-2.5 py-0.5 text-[11px] text-cyan-200">
                            {getReadTime(post)}
                          </span>
                        </div>
                        <h3 className="mt-2.5 line-clamp-2 font-display text-lg font-semibold text-[#f8fafc] transition-colors group-hover:text-cyan-200">
                          {post.title}
                        </h3>
                        <p
                          className={`mt-3 text-sm leading-6 text-[#cbd5e1]/90 ${cover ? "line-clamp-5" : "line-clamp-8"
                            }`}
                        >
                          {longExcerpt}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-end border-t border-sky-200/15 pt-4">
                        <Link
                          to={`/blog/${post.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 transition-all hover:gap-2 hover:text-cyan-200"
                        >
                          Read Full Article
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* How We Work Interactive Process Diagram (End of Home) */}
      <motion.section
        id="how-we-work"
        initial={{ opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.14 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-6"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300">
              Process
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold uppercase tracking-tight text-[#f8fafc] sm:text-5xl">
              How we turn rough ideas into <span className="prism-text-gradient">real products.</span>
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#94a3b8] sm:text-base">
              A clear, collaborative process built around the problem, weekly visibility, and launch-ready delivery.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/contact"
              className="prism-button-primary inline-flex items-center gap-2 rounded-full px-8 py-2.5 text-xs font-semibold sm:text-sm"
            >
              <span className="whitespace-nowrap">Start a Build</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className={`${liquidCardClass} p-5 sm:p-8`}>
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-cyan-200/15 pb-4 text-xs text-cyan-200/90">
            <span className="font-mono uppercase tracking-[0.2em]">
              A product system, not a black box
            </span>
            <span className="font-mono text-[#94a3b8]">
              {activeStep} / 04 · Interactive Flow
            </span>
          </div>

          <div className="relative grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-14 hidden h-[2px] bg-gradient-to-r from-cyan-400/30 via-cyan-300/80 to-indigo-400/30 lg:block"
            />

            {WORKFLOW_STEPS.map((step) => {
              const Icon = step.icon;
              const isSelected = step.num === activeStep;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => setActiveStep(step.num)}
                  className={`group/node relative z-10 flex flex-col items-center rounded-3xl border p-5 text-center transition-all duration-300 hover:-translate-y-1.5 ${isSelected
                      ? "border-cyan-300/65 bg-cyan-400/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_0_32px_rgba(34,211,238,0.22)]"
                      : "border-white/15 bg-white/[0.04] hover:border-cyan-300/40 hover:bg-white/[0.08]"
                    }`}
                >
                  <div
                    className={`flex h-20 w-20 flex-col items-center justify-center rounded-full border transition-all duration-300 ${isSelected
                        ? "border-cyan-200 bg-[#091530] text-cyan-200 shadow-[0_0_24px_rgba(34,211,238,0.45)]"
                        : "border-cyan-300/30 bg-[#070d1f] text-cyan-300 group-hover/node:scale-105"
                      }`}
                  >
                    <span className="font-mono text-xs font-bold text-cyan-300">
                      {step.num}
                    </span>
                    <Icon className="mt-1 h-5 w-5" strokeWidth={1.7} />
                  </div>

                  <h3 className="mt-4 font-display text-base font-bold tracking-wide text-[#f8fafc]">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-xs text-[#94a3b8]">{step.subtitle}</p>
                  <span className="mt-3 rounded-full border border-cyan-300/30 bg-[#060b1b]/80 px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-cyan-200">
                    {step.badge}
                  </span>
                </button>
              );
            })}
          </div>

          <motion.div
            key={currentStep.num}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24 }}
            className="mt-7 flex flex-col gap-3 rounded-2xl border border-cyan-200/20 bg-white/[0.05] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
          >
            <div className="min-w-0">
              <p className="font-mono text-xs font-semibold text-cyan-300">
                STAGE {currentStep.num} · {currentStep.title}
              </p>
              <p className="mt-1 text-sm text-[#e2e8f0]">{currentStep.summary}</p>
            </div>
            <Link
              to="/about"
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
            >
              Full Journey <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </motion.div>
        </div>
      </motion.section>

      {/* Bottom counts strip */}
      <motion.section
        aria-label="Portfolio counts"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.2 }}
        transition={{ duration: 0.35 }}
        className="border-t border-sky-200/15 pt-8"
      >
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#94a3b8]">
            Archive Snapshot
          </p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Link
                  key={stat.label}
                  to={stat.to}
                  className="flex items-center gap-3 rounded-2xl border border-sky-200/20 bg-transparent px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:border-cyan-300/45 hover:bg-white/[0.11]"
                >
                  <Icon className="h-4 w-4 shrink-0 text-cyan-300" strokeWidth={1.7} />
                  <div className="min-w-0">
                    {loading ? (
                      <Skeleton className="h-5 w-8" />
                    ) : (
                      <p className="font-display text-base font-bold text-[#f8fafc]">
                        {stat.value}
                      </p>
                    )}
                    <p className="truncate text-[11px] text-[#94a3b8]">{stat.label}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </motion.section>
    </div>
  );
};

export default Home;