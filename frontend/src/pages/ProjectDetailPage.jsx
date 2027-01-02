import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  ExternalLink,
  FileCode2,
  Pin,
} from "lucide-react";
import { publicApi, extractApiError } from "../services/api.js";
import GlassCard from "../Components/common/GlassCard.jsx";
import { Skeleton } from "../Components/common/Skeleton.jsx";
import ErrorRetry from "../Components/common/ErrorRetry.jsx";
import AttachmentGallery from "../Components/common/AttachmentGallery.jsx";
import { formatDate } from "../utils/format.js";

export function ProjectDetailPage() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const loadProject = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotFound(false);
    try {
      const { data } = await publicApi.getProjectBySlug(slug);
      setProject(data || null);
    } catch (err) {
      if (err.response?.status === 404 || err.statusCode === 404) {
        setNotFound(true);
      } else {
        setError(extractApiError(err, "Unable to load project details."));
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadProject();
  }, [loadProject]);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <Link
        to="/projects"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#94a3b8] transition-colors hover:text-cyan-300"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
        Back to Projects
      </Link>

      {loading ? (
        <GlassCard className="space-y-4 p-6 sm:p-8">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-72 w-full rounded-2xl" />
        </GlassCard>
      ) : notFound ? (
        <GlassCard className="p-10 text-center">
          <h1 className="font-display text-2xl font-bold text-[#f8fafc]">
            Project not found
          </h1>
          <p className="mt-2 text-sm text-[#94a3b8]">
            This project may have been removed or is not publicly visible.
          </p>
          <Link
            to="/projects"
            className="prism-button-primary mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            Browse Projects
          </Link>
        </GlassCard>
      ) : error ? (
        <ErrorRetry message={error} onRetry={loadProject} />
      ) : project ? (
        <article className="space-y-8">
          <GlassCard className="space-y-6 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2.5">
              {project.isPinned ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-cyan-300/40 bg-cyan-500/15 px-3 py-1 text-xs font-medium text-cyan-200">
                  <Pin className="h-3.5 w-3.5" strokeWidth={1.7} />
                  Pinned
                </span>
              ) : null}
              {project.createdAt ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-[#94a3b8]">
                  <Calendar className="h-3.5 w-3.5" strokeWidth={1.6} />
                  {formatDate(project.createdAt)}
                </span>
              ) : null}
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-[#f8fafc] sm:text-4xl">
              {project.title}
            </h1>

            <p className="whitespace-pre-line text-base leading-8 text-[#cbd5e1]">
              {project.description}
            </p>

            {Array.isArray(project.techStack) && project.techStack.length > 0 ? (
              <div className="space-y-2">
                <h2 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#94a3b8]">
                  Tech Stack
                </h2>
                <div className="flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-blue-400/25 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {Array.isArray(project.tags) && project.tags.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag) => (
                  <span key={tag} className="text-xs font-medium text-cyan-300">
                    #{tag}
                  </span>
                ))}
              </div>
            ) : null}

            {(project.links?.length > 0 || project.caseStudyUrl) ? (
              <div className="flex flex-wrap gap-3 border-t border-white/[0.08] pt-5">
                {project.caseStudyUrl ? (
                  <a
                    href={project.caseStudyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="prism-button-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
                  >
                    <FileCode2 className="h-4 w-4" strokeWidth={1.7} />
                    Case Study
                  </a>
                ) : null}
                {(project.links || []).map((link) => (
                  <a
                    key={`${link.label}-${link.url}`}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-5 py-2.5 text-sm font-medium text-[#f8fafc] transition-colors hover:border-cyan-400/45 hover:bg-white/[0.1]"
                  >
                    <ExternalLink className="h-4 w-4" strokeWidth={1.6} />
                    {link.label}
                  </a>
                ))}
              </div>
            ) : null}
          </GlassCard>

          <AttachmentGallery
            attachments={project.attachments || []}
            demoVideo={project.demoVideo || null}
          />
        </article>
      ) : null}
    </div>
  );
}

export default ProjectDetailPage;
