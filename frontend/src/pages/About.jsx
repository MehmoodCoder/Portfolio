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

const MILESTONES = [
  {
    title: "Amphersoft",
    label: "Chapter 01",
    icon: Rocket,
    description:
      "First spark into software craftsmanship — building foundational curiosity about how real-world digital products are structured and shipped.",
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
      "Sharpened engineering discipline through mentorship, Data Structures & Algorithms practice, and collaborative code reviews.",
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
      "Currently pursuing a 3-year Diploma of Associate Engineering in Software Technology under the joint TEVTA, GCT Printing & Graphic Arts Lahore, and Shenzhen Institute program - strengthening applied software engineering ahead of relocation to China.",
  },
];

const About = () => {
  const [experiences, setExperiences] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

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
    <div className="mx-auto w-full max-w-7xl space-y-20 px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      {/* Bio header */}
      <section className="grid items-center gap-10 rounded-3xl border border-white/[0.08] bg-[#0d1429]/55 p-6 backdrop-blur-xl sm:p-10 lg:grid-cols-[0.85fr_1.15fr]">
        <PrismArtwork compact />
        <div className="space-y-4 text-center lg:text-left">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300">
            About Me
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#f8fafc] sm:text-5xl">
            Engineering with <span className="prism-text-gradient">clarity &amp; craft</span>
          </h1>
          <p className="text-base leading-7 text-[#cbd5e1]">
            I'm Mehmood Hassan - a full-stack MERN and Python developer focused on clean system architecture, secure APIs, QA-minded validation, and responsive dark-glass interfaces.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2 lg:justify-start">
            <Link
              to="/projects"
              className="prism-button-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
            >
              Explore Projects
              <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-medium text-[#f8fafc] transition-colors hover:border-cyan-400/40 hover:bg-white/[0.08]"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </section>

      {/* Section 1: General Milestone Timeline */}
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
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="relative"
              >
                <span className="absolute -left-[35px] top-5 flex h-5 w-5 items-center justify-center rounded-full border border-cyan-300/60 bg-[#050713] shadow-[0_0_12px_rgba(34,211,238,0.45)] sm:-left-[43px]">
                  <span className="h-2 w-2 rounded-full bg-cyan-300" />
                </span>
                <GlassCard hover className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-400/25 bg-blue-500/10 text-cyan-300">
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
                  <p className="mt-3 text-sm leading-6 text-[#94a3b8]">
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
            <GlassCard hover className="border-emerald-400/20 bg-gradient-to-r from-emerald-500/[0.06] to-cyan-500/[0.06] p-5 sm:p-6">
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

      {/* Section 2: Dedicated Experience Timeline (live from GET /api/portfolio/about) */}
      <section aria-labelledby="experience-heading" className="space-y-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-violet-300">
            Track Record
          </p>
          <h2 id="experience-heading" className="mt-1 font-display text-3xl font-bold text-[#f8fafc]">
            Experience
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-[#94a3b8]">
            Fellowships, internships, and roles experience - click any entry to explore the full story behind the work.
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
            description="No experience records added yet — check back soon."
          />
        ) : (
          <>
            <div className="relative space-y-5 border-l border-violet-400/25 pl-6 sm:pl-8">
              {experiences.map((exp, idx) => (
                <motion.div
                  key={exp._id}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                  className="relative"
                >
                  <span className="absolute -left-[35px] top-6 flex h-5 w-5 items-center justify-center rounded-full border border-violet-300/60 bg-[#050713] shadow-[0_0_12px_rgba(139,92,246,0.45)] sm:-left-[43px]">
                    <span className="h-2 w-2 rounded-full bg-violet-300" />
                  </span>
                  <Link to={`/experience/${exp._id}`} className="block">
                    <GlassCard hover className="p-5 sm:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/10 text-violet-300">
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
                        <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-[#cbd5e1]">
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

      {/* Section 3: Toolkit split into 3 separate sub-sections */}
      <div className="space-y-14">
        {/* 3.1 Tech Stack */}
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
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {TECH_STACK_ITEMS.map((item, idx) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.28, delay: idx * 0.03 }}
              >
                <TechBadge item={item} />
              </motion.div>
            ))}
          </div>
        </section>

        {/* 3.2 Skills & Languages */}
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
                Programming languages and core computer-science &amp; engineering disciplines.
              </p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {SKILLS_LANGUAGES_ITEMS.map((item, idx) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.28, delay: idx * 0.03 }}
              >
                <TechBadge item={item} />
              </motion.div>
            ))}
          </div>
        </section>

        {/* 3.3 Tools & Platforms */}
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
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {TOOLS_PLATFORMS_ITEMS.map((item, idx) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.28, delay: idx * 0.03 }}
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
