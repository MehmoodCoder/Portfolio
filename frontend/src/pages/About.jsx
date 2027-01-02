import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  Code2,
  Compass,
  GraduationCap,
  Layers,
  Rocket,
  Sparkles,
  Wrench,
} from "lucide-react";
import { publicApi } from "../services/api.js";
import GlassCard from "../Components/common/GlassCard.jsx";
import PrismArtwork from "../Components/common/PrismArtwork.jsx";
import Pagination from "../Components/common/Pagination.jsx";
import { Skeleton } from "../Components/common/Skeleton.jsx";
import EmptyState from "../Components/common/EmptyState.jsx";
import TechBadge from "../Components/common/TechStackIcons.jsx";
import {
  TECH_STACK_ITEMS,
  SKILLS_LANGUAGES_ITEMS,
  TOOLS_PLATFORMS_ITEMS,
} from "../config/techStack.jsx";

const HERO_PILLARS = [
  { title: "FULL-STACK", subtitle: "Frontend to database", icon: Code2 },
  { title: "PRODUCT-FOCUSED", subtitle: "Built around real users", icon: Compass },
  { title: "DELIVERY-DRIVEN", subtitle: "Clean code and QA", icon: Sparkles },
];

const HERO_RAILS = [
  { id: "01", label: "MERN BUILDER" },
  { id: "02", label: "JAVA & SQL" },
  { id: "03", label: "SYSTEMS CRAFT" },
];

const MILESTONES = [
  {
    title: "Amphersoft",
    label: "Chapter 01",
    icon: Rocket,
    description:
      "First spark into software craftsmanship, building foundational curiosity about how real-world digital products are structured and shipped.",
  },
  {
    title: "10th Grade",
    label: "Chapter 02",
    icon: GraduationCap,
    description:
      "Balanced academics with dedicated self-study in programming fundamentals, web development, and problem-solving.",
  },
  {
    title: "Dev Weekends Fellowship & DSA",
    label: "Chapter 03 · Present",
    icon: Code2,
    description:
      "Sharpened engineering discipline through mentorship, Data Structures and Algorithms practice, and collaborative code reviews.",
  },
  {
    title: "GrowthLift Digital",
    label: "Chapter 04",
    icon: Compass,
    description:
      "Applied modern frontend and backend workflows to real client-oriented builds, strengthening QA mindset and delivery quality.",
  },
  {
    title: "DAE Software Technology Diploma (TEVTA & Shenzhen)",
    label: "Chapter 05 · Present",
    icon: GraduationCap,
    description:
      "Currently pursuing a 3-year Diploma of Associate Engineering in Software Technology under the joint TEVTA, GCT Printing and Graphic Arts Lahore, and Shenzhen Institute program, strengthening applied software engineering ahead of relocation to China.",
  },
];

const liquidPanelClass =
  "relative overflow-hidden rounded-[30px] border border-cyan-200/20 bg-[linear-gradient(150deg,rgba(255,255,255,0.12),rgba(11,22,49,0.82)_48%,rgba(5,9,22,0.94))] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_24px_70px_rgba(2,6,23,0.65)] backdrop-blur-2xl";

const About = () => {
  const [experiences, setExperiences] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [activeRail, setActiveRail] = useState(HERO_RAILS[0].id);

  const loadExperience = useCallback(async (targetPage = 1) => {
    setLoading(true);
    try {
      const { data, meta: responseMeta } = await publicApi.getAbout({
        page: targetPage,
        limit: 10,
      });
      setExperiences(Array.isArray(data) ? data : []);
      if (responseMeta) setMeta(responseMeta);
    } catch {
      setExperiences([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExperience(page);
  }, [page, loadExperience]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-20 overflow-x-hidden px-4 pb-24 pt-8 sm:px-6 lg:px-8">
      {/* Editorial Bio Hero (no photo, liquid glass rail + prism card) */}
      <section className={`${liquidPanelClass} grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-[0.95fr_1.05fr]`}>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl"
        />

        <div className="relative z-10 flex items-center gap-4 sm:gap-6">
          <div className="flex flex-col items-center gap-3">
            <span className="font-mono text-xs font-semibold text-cyan-300">01</span>
            <div className="relative flex w-px flex-1 min-h-[210px] flex-col justify-between bg-gradient-to-b from-cyan-300/70 via-sky-400/40 to-indigo-400/60">
              {HERO_RAILS.map((rail) => {
                const isActive = rail.id === activeRail;
                return (
                  <button
                    key={rail.id}
                    type="button"
                    onClick={() => setActiveRail(rail.id)}
                    className={`group relative -left-2.5 flex items-center gap-2.5 text-left transition-transform duration-200 hover:translate-x-1`}
                  >
                    <span
                      className={`h-5 w-5 rounded-full border transition-all ${isActive
                          ? "border-cyan-200 bg-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.85)]"
                          : "border-white/25 bg-[#080d1d]"
                        }`}
                    />
                    <span
                      className={`whitespace-nowrap rounded-xl border px-3 py-1.5 text-[11px] font-semibold tracking-wider backdrop-blur-md transition-all ${isActive
                          ? "border-cyan-300/60 bg-cyan-400/20 text-cyan-100"
                          : "border-white/15 bg-white/[0.04] text-[#cbd5e1] group-hover:border-cyan-300/35"
                        }`}
                    >
                      {rail.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-xs font-semibold text-indigo-300">04</span>
          </div>

          <motion.div
            key={activeRail}
            initial={{ opacity: 0.7, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="min-w-0 flex-1"
          >
            <PrismArtwork compact />
          </motion.div>
        </div>

        <div className="relative z-10 min-w-0 space-y-5 text-center lg:text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300">
            About Me
          </p>
          <h1 className="font-display text-3xl font-bold uppercase leading-[1.03] tracking-tight text-[#f8fafc] sm:text-5xl">
            Hi, I&apos;m <span className="prism-text-gradient">Mehmood.</span>
            <br />
            I turn ideas into working products.
          </h1>
          <p className="text-base leading-7 text-[#cbd5e1]">
            I am Mehmood Hassan, a full-stack MERN developer and QA-minded engineer building dependable web apps from interface and API routes to database persistence and deployment.
          </p>
          <p className="text-sm leading-7 text-[#94a3b8]">
            Focused on clear architecture, responsive liquid-glass surfaces, and disciplined execution across client builds and my DAE Software Technology diploma track.
          </p>

          <div className="grid grid-cols-1 gap-4 border-y border-white/10 py-4 sm:grid-cols-3">
            {HERO_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.04] p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-300/35"
                >
                  <Icon className="mx-auto h-4 w-4 text-cyan-300 lg:mx-0" strokeWidth={1.7} />
                  <p className="mt-2 text-xs font-bold tracking-wide text-[#f8fafc]">
                    {pillar.title}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#94a3b8]">{pillar.subtitle}</p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1 lg:justify-start">
            <Link
              to="/projects"
              className="prism-button-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-transform duration-200 hover:-translate-y-0.5"
            >
              Explore Projects
              <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-cyan-200/25 bg-white/[0.06] px-6 py-3 text-sm font-semibold text-[#f8fafc] transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-300/50 hover:bg-white/[0.12]"
            >
              Get in Touch
            </Link>
          </div>

          <div className="flex flex-wrap justify-center gap-2 pt-1 lg:justify-start">
            {TECH_STACK_ITEMS.slice(0, 6).map((item) => (
              <span
                key={item.name}
                className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-xs font-medium text-[#cbd5e1] transition-colors hover:border-cyan-300/40 hover:text-white"
              >
                {item.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Section 1: General Milestone Timeline (glitch-free scroll reveal) */}
      <section aria-labelledby="timeline-heading" className="space-y-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300">
            Journey
          </p>
          <h2 id="timeline-heading" className="mt-1 font-display text-3xl font-bold text-[#f8fafc]">
            Milestone Timeline
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#94a3b8]">
            How curiosity turned into structured full-stack engineering practice.
          </p>
        </div>

        <div className="relative space-y-5 border-l border-cyan-400/25 pl-6 sm:pl-8">
          {MILESTONES.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.2) }}
                className="relative will-change-transform"
              >
                <span className="absolute -left-[35px] top-5 flex h-5 w-5 items-center justify-center rounded-full border border-cyan-300/60 bg-[#050713] shadow-[0_0_12px_rgba(34,211,238,0.45)] sm:-left-[43px]">
                  <span className="h-2 w-2 rounded-full bg-cyan-300" />
                </span>
                <GlassCard hover className={`${liquidPanelClass} p-5 sm:p-6`}>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-300/30 bg-cyan-400/10 text-cyan-200">
                      <Icon className="h-5 w-5" strokeWidth={1.6} />
                    </span>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                        {step.label}
                      </p>
                      <h3 className="font-display text-lg font-semibold text-[#f8fafc]">
                        {step.title}
                      </h3>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-[#cbd5e1]">
                    {step.description}
                  </p>
                </GlassCard>
              </motion.div>
            );
          })}

          <div className="relative pt-1">
            <span className="absolute -left-[35px] top-6 flex h-5 w-5 items-center justify-center rounded-full border border-emerald-400/70 bg-[#050713] shadow-[0_0_14px_rgba(52,211,153,0.45)] sm:-left-[43px]">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <GlassCard hover className="border-emerald-400/25 bg-gradient-to-r from-emerald-500/[0.08] to-cyan-500/[0.08] p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-emerald-300" strokeWidth={1.6} />
                <h3 className="font-display text-lg font-semibold text-[#f8fafc]">
                  Keep working.
                </h3>
              </div>
              <p className="mt-1.5 text-sm text-[#cbd5e1]">
                Continuously learning, shipping resilient software, and raising the bar on every release.
              </p>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* Section 2: Dedicated Experience Timeline */}
      <section aria-labelledby="experience-heading" className="space-y-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-violet-300">
            Track Record
          </p>
          <h2 id="experience-heading" className="mt-1 font-display text-3xl font-bold text-[#f8fafc]">
            Experience
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#94a3b8]">
            Fellowships, internships, and roles experience. Click any entry to explore the full story behind the work.
          </p>
        </div>

        {loading ? (
          <div className="space-y-4">
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
        ) : experiences.length === 0 ? (
          <EmptyState
            icon={Briefcase}
            title="No experience records yet"
            description="No experience records added yet, check back soon."
          />
        ) : (
          <>
            <div className="relative space-y-5 border-l border-violet-400/25 pl-6 sm:pl-8">
              {experiences.map((exp, idx) => (
                <motion.div
                  key={exp._id}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{ duration: 0.32, delay: Math.min(idx * 0.04, 0.2) }}
                  className="relative will-change-transform"
                >
                  <span className="absolute -left-[35px] top-6 flex h-5 w-5 items-center justify-center rounded-full border border-violet-300/60 bg-[#050713] shadow-[0_0_12px_rgba(139,92,246,0.45)] sm:-left-[43px]">
                    <span className="h-2 w-2 rounded-full bg-violet-300" />
                  </span>
                  <Link to={`/experience/${exp._id}`} className="block">
                    <GlassCard hover className={`${liquidPanelClass} p-5 sm:p-6`}>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/30 bg-violet-500/10 text-violet-300">
                            <Briefcase className="h-5 w-5" strokeWidth={1.6} />
                          </span>
                          <div>
                            <h3 className="font-display text-lg font-semibold text-[#f8fafc]">
                              {exp.roleTitle}
                            </h3>
                            <p className="text-sm font-medium text-cyan-300">
                              {exp.organization}
                            </p>
                          </div>
                        </div>
                        <span className="rounded-full border border-white/15 bg-white/[0.05] px-3 py-1 text-xs text-[#cbd5e1]">
                          {exp.duration}
                        </span>
                      </div>
                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#94a3b8]">
                        {exp.summary}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-[#94a3b8]">
                          {exp.attachments?.length
                            ? `${exp.attachments.length} attachment${exp.attachments.length > 1 ? "s" : ""} included`
                            : "View full role summary"}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-semibold text-cyan-300">
                          View Details <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.7} />
                        </span>
                      </div>
                    </GlassCard>
                  </Link>
                </motion.div>
              ))}
            </div>

            <Pagination
              page={meta.page || page}
              totalPages={meta.totalPages || 1}
              total={meta.total}
              limit={meta.limit}
              onPageChange={(next) => setPage(next)}
            />
          </>
        )}
      </section>

      {/* Section 3: Toolkit */}
      <div className="space-y-14">
        <section aria-labelledby="techstack-heading" className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/25 bg-cyan-500/10 text-cyan-300">
              <Layers className="h-5 w-5" strokeWidth={1.6} />
            </span>
            <div>
              <h2 id="techstack-heading" className="font-display text-2xl font-bold text-[#f8fafc] sm:text-3xl">
                Tech Stack
              </h2>
              <p className="text-sm text-[#94a3b8]">
                Frameworks, runtimes, and databases I ship production apps with.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {TECH_STACK_ITEMS.map((item, idx) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.28, delay: Math.min(idx * 0.03, 0.18) }}
                className="min-w-0"
              >
                <TechBadge item={item} />
              </motion.div>
            ))}
          </div>
        </section>

        <section aria-labelledby="skills-heading" className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-400/25 bg-blue-500/10 text-blue-300">
              <Code2 className="h-5 w-5" strokeWidth={1.6} />
            </span>
            <div>
              <h2 id="skills-heading" className="font-display text-2xl font-bold text-[#f8fafc] sm:text-3xl">
                Skills &amp; Languages
              </h2>
              <p className="text-sm text-[#94a3b8]">
                Programming languages and core computer-science and engineering disciplines.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {SKILLS_LANGUAGES_ITEMS.map((item, idx) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.28, delay: Math.min(idx * 0.03, 0.18) }}
                className="min-w-0"
              >
                <TechBadge item={item} />
              </motion.div>
            ))}
          </div>
        </section>

        <section aria-labelledby="tools-heading" className="space-y-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/10 text-violet-300">
              <Wrench className="h-5 w-5" strokeWidth={1.6} />
            </span>
            <div>
              <h2 id="tools-heading" className="font-display text-2xl font-bold text-[#f8fafc] sm:text-3xl">
                Tools &amp; Platforms
              </h2>
              <p className="text-sm text-[#94a3b8]">
                Workflow, design, testing, and cloud deployment tools in my daily stack.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {TOOLS_PLATFORMS_ITEMS.map((item, idx) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.28, delay: Math.min(idx * 0.03, 0.18) }}
                className="min-w-0"
              >
                <TechBadge item={item} />
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default About;