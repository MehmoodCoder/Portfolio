import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FolderKanban, Search, X } from "lucide-react";
import { publicApi } from "../services/api.js";
import ProjectCard from "../Components/Projects/ProjectCard.jsx";
import Pagination from "../Components/common/Pagination.jsx";
import { CardSkeleton } from "../Components/common/Skeleton.jsx";
import EmptyState from "../Components/common/EmptyState.jsx";

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState("");
  const [loading, setLoading] = useState(true);

  const loadProjects = useCallback(async (targetPage = 1) => {
    setLoading(true);
    try {
      const { data, meta: responseMeta } = await publicApi.getProjects({
        page: targetPage,
        limit: 9,
      });
      setProjects(Array.isArray(data) ? data : []);
      if (responseMeta) setMeta(responseMeta);
    } catch {
      setProjects([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects(page);
  }, [page, loadProjects]);

  const allTags = useMemo(() => {
    const set = new Set();
    for (const p of projects) {
      if (Array.isArray(p.tags)) {
        for (const t of p.tags) set.add(t);
      }
    }
    return [...set];
  }, [projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesTag =
        !activeTag || (Array.isArray(project.tags) && project.tags.includes(activeTag));
      if (!matchesTag) return false;
      if (!q) return true;
      const hay = [
        project.title,
        project.description,
        ...(Array.isArray(project.techStack) ? project.techStack : []),
        ...(Array.isArray(project.tags) ? project.tags : []),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [projects, search, activeTag]);

  const clearFilters = () => {
    setSearch("");
    setActiveTag("");
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 overflow-x-hidden px-4 pb-24 pt-6 sm:space-y-8 sm:px-6 sm:pt-8 lg:px-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300">
            Portfolio
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#f8fafc] sm:text-4xl">
            Projects
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#94a3b8] sm:text-base">
            Production builds, API architectures, and interfaces powered by the live MH Portfolio backend.
          </p>
        </div>

        <div className="relative w-full min-w-0 md:w-72">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a3b8]"
            strokeWidth={1.6}
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects or stack..."
            aria-label="Search projects"
            className="w-full rounded-full border border-white/10 bg-[#0d1429]/70 py-2.5 pl-10 pr-4 text-sm text-[#f8fafc] placeholder:text-[#64748b] outline-none backdrop-blur-md transition-colors focus:border-cyan-400/50"
          />
        </div>
      </div>

      {allTags.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTag("")}
            className={`rounded-full border px-3 py-1 text-xs font-medium transition-all ${!activeTag
                ? "border-cyan-400/50 bg-cyan-500/20 text-white"
                : "border-white/10 bg-white/[0.03] text-[#cbd5e1] hover:border-white/25 hover:text-white"
              }`}
          >
            All
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag(activeTag === tag ? "" : tag)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-all ${activeTag === tag
                  ? "border-cyan-400/50 bg-cyan-500/20 text-white"
                  : "border-white/10 bg-white/[0.03] text-[#cbd5e1] hover:border-white/25 hover:text-white"
                }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      ) : null}

      {loading ? (
        <CardSkeleton count={6} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title={search || activeTag ? "No matching projects" : "No projects published yet"}
          description={
            search || activeTag
              ? "Try clearing your search or tag filter."
              : "No projects published yet — check back soon."
          }
          action={
            search || activeTag ? (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-4 py-2 text-xs font-medium text-cyan-200 transition-colors hover:bg-cyan-500/20"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.6} />
                Clear Filters
              </button>
            ) : null
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((project, idx) => (
              <motion.div
                key={project._id || project.slug}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: idx * 0.04 }}
                className="h-full min-w-0"
              >
                <ProjectCard project={project} />
              </motion.div>
            ))}
          </div>

          <Pagination
            page={meta.page || page}
            totalPages={meta.totalPages || 1}
            total={meta.total}
            limit={meta.limit}
            onPageChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </>
      )}
    </div>
  );
};

export default Projects;