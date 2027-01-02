import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ExternalLink,
  Eye,
  FolderKanban,
  Pin,
  PlayCircle,
} from "lucide-react";
import GlassCard from "../common/GlassCard.jsx";
import Modal from "../common/Modal.jsx";

export function ProjectCard({ project }) {
  const [previewOpen, setPreviewOpen] = useState(false);

  const thumbnail =
    project.attachments?.find((item) => item?.resourceType === "image")?.url || null;
  const hasDemoVideo = Boolean(project.demoVideo?.url);
  const links = Array.isArray(project.links) ? project.links : [];
  const techStack = Array.isArray(project.techStack) ? project.techStack : [];
  const tags = Array.isArray(project.tags) ? project.tags : [];

  return (
    <>
      <GlassCard hover className="group flex h-full min-w-0 flex-col overflow-hidden">
        <div className="relative aspect-video w-full overflow-hidden border-b border-white/[0.08] bg-[#080d1d]">
          {thumbnail ? (
            <img
              src={thumbnail}
              alt={project.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-blue-600/15 via-[#0d1429] to-violet-600/15 text-cyan-300/70">
              <FolderKanban className="h-10 w-10" strokeWidth={1.4} />
              <span className="mt-2 max-w-[90%] truncate px-2 text-xs font-medium text-[#94a3b8]">
                {project.title}
              </span>
            </div>
          )}

          <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
            {project.isPinned ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-cyan-300/40 bg-[#050713]/80 px-2.5 py-1 text-[11px] font-medium text-cyan-200 backdrop-blur-md">
                <Pin className="h-3 w-3" strokeWidth={1.8} />
                Pinned
              </span>
            ) : (
              <span />
            )}

            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              aria-label={`Quick preview ${project.title}`}
              title="Quick preview"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-[#050713]/80 text-[#f8fafc] backdrop-blur-md transition-all hover:scale-105 hover:border-cyan-400/50 hover:bg-cyan-500/20 hover:text-cyan-200"
            >
              <Eye className="h-4 w-4" strokeWidth={1.6} />
            </button>
          </div>

          {hasDemoVideo ? (
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-violet-400/35 bg-[#050713]/80 px-2.5 py-1 text-[11px] font-medium text-violet-200 backdrop-blur-md">
              <PlayCircle className="h-3 w-3" strokeWidth={1.7} />
              Demo Video
            </span>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-display text-base font-semibold text-[#f8fafc] transition-colors group-hover:text-cyan-200 sm:text-lg">
              {project.title}
            </h3>
            <p className="mt-2 line-clamp-3 break-words text-sm leading-6 text-[#94a3b8]">
              {project.description}
            </p>

            {techStack.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {techStack.slice(0, 5).map((tech) => (
                  <span
                    key={tech}
                    className="max-w-full truncate rounded-full border border-blue-400/20 bg-blue-500/10 px-2.5 py-0.5 text-[11px] font-medium text-blue-200"
                  >
                    {tech}
                  </span>
                ))}
                {techStack.length > 5 ? (
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-[#94a3b8]">
                    +{techStack.length - 5}
                  </span>
                ) : null}
              </div>
            ) : null}

            {tags.length > 0 ? (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="max-w-full truncate text-[11px] text-cyan-300/80"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-4">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#cbd5e1] transition-colors hover:text-cyan-300"
            >
              <Eye className="h-3.5 w-3.5" strokeWidth={1.6} />
              Preview
            </button>

            <Link
              to={`/projects/${project.slug}`}
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-cyan-300 transition-all hover:gap-2 hover:text-cyan-200"
            >
              View Details
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
            </Link>
          </div>
        </div>
      </GlassCard>

      <Modal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={project.title}
        subtitle={hasDemoVideo ? "Demo video & project links" : "Project preview & links"}
        size="lg"
        footer={
          <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:gap-3">
            {links.map((link) => (
              <a
                key={`${link.label}-${link.url}`}
                href={link.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-3.5 py-2 text-xs font-medium text-[#f8fafc] transition-colors hover:border-cyan-400/40 hover:bg-white/[0.1] sm:px-4"
              >
                <ExternalLink className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
                <span className="truncate">{link.label}</span>
              </a>
            ))}
            <Link
              to={`/projects/${project.slug}`}
              onClick={() => setPreviewOpen(false)}
              className="prism-button-primary inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold sm:px-5"
            >
              Full Case Study
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
            </Link>
          </div>
        }
      >
        <div className="min-w-0 space-y-4">
          {hasDemoVideo ? (
            <div className="overflow-hidden rounded-xl border border-white/10 bg-black">
              <video
                controls
                playsInline
                preload="metadata"
                src={project.demoVideo.url}
                className="aspect-video w-full object-contain"
              >
                Your browser does not support video playback.
              </video>
            </div>
          ) : thumbnail ? (
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#050713]">
              <img
                src={thumbnail}
                alt={project.title}
                className="aspect-video w-full object-cover"
              />
            </div>
          ) : null}

          <p className="break-words text-sm leading-7 text-[#cbd5e1]">
            {project.description}
          </p>

          {techStack.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {techStack.map((tech) => (
                <span
                  key={tech}
                  className="max-w-full truncate rounded-full border border-blue-400/25 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </Modal>
    </>
  );
}

export default ProjectCard;