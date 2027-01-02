import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Briefcase, Calendar } from "lucide-react";
import { publicApi, extractApiError } from "../services/api.js";
import GlassCard from "../Components/common/GlassCard.jsx";
import { Skeleton } from "../Components/common/Skeleton.jsx";
import ErrorRetry from "../Components/common/ErrorRetry.jsx";
import AttachmentGallery from "../Components/common/AttachmentGallery.jsx";

export function ExperienceDetailPage() {
  const { id } = useParams();
  const [experience, setExperience] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const loadExperience = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotFound(false);
    try {
      const { data } = await publicApi.getExperienceById(id);
      setExperience(data || null);
    } catch (err) {
      if (err.response?.status === 404 || err.statusCode === 404) {
        setNotFound(true);
      } else {
        setError(extractApiError(err, "Unable to load experience details."));
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadExperience();
  }, [loadExperience]);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8 px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <Link
        to="/about"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#94a3b8] transition-colors hover:text-cyan-300"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
        Back to About
      </Link>

      {loading ? (
        <GlassCard className="space-y-4 p-6 sm:p-8">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-32 w-full" />
        </GlassCard>
      ) : notFound ? (
        <GlassCard className="p-10 text-center">
          <h1 className="font-display text-2xl font-bold text-[#f8fafc]">
            Experience record not found
          </h1>
          <Link
            to="/about"
            className="prism-button-primary mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            Back to About
          </Link>
        </GlassCard>
      ) : error ? (
        <ErrorRetry message={error} onRetry={loadExperience} />
      ) : experience ? (
        <article className="space-y-8">
          <GlassCard className="space-y-5 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/10 text-violet-300">
                <Briefcase className="h-5 w-5" strokeWidth={1.6} />
              </span>
              <div>
                <p className="text-sm font-medium text-cyan-300">
                  {experience.organization}
                </p>
                <p className="inline-flex items-center gap-1.5 text-xs text-[#94a3b8]">
                  <Calendar className="h-3.5 w-3.5" strokeWidth={1.6} />
                  {experience.duration}
                </p>
              </div>
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-[#f8fafc] sm:text-4xl">
              {experience.roleTitle}
            </h1>

            <p className="whitespace-pre-line text-base leading-8 text-[#cbd5e1]">
              {experience.summary}
            </p>
          </GlassCard>

          <AttachmentGallery attachments={experience.attachments || []} />
        </article>
      ) : null}
    </div>
  );
}

export default ExperienceDetailPage;
