import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar } from "lucide-react";
import { publicApi, extractApiError } from "../services/api.js";
import GlassCard from "../Components/common/GlassCard.jsx";
import { Skeleton } from "../Components/common/Skeleton.jsx";
import ErrorRetry from "../Components/common/ErrorRetry.jsx";
import AttachmentGallery from "../Components/common/AttachmentGallery.jsx";
import { formatDate } from "../utils/format.js";

export function BlogDetailPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const loadPost = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotFound(false);
    try {
      const { data } = await publicApi.getBlogBySlug(slug);
      setPost(data || null);
    } catch (err) {
      if (err.response?.status === 404 || err.statusCode === 404) {
        setNotFound(true);
      } else {
        setError(extractApiError(err, "Unable to load article."));
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-8 px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <Link
        to="/blog"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#94a3b8] transition-colors hover:text-cyan-300"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
        Back to Blog
      </Link>

      {loading ? (
        <GlassCard className="space-y-4 p-6 sm:p-8">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-56 w-full" />
        </GlassCard>
      ) : notFound ? (
        <GlassCard className="p-10 text-center">
          <h1 className="font-display text-2xl font-bold text-[#f8fafc]">
            Article not found
          </h1>
          <Link
            to="/blog"
            className="prism-button-primary mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            Browse Blog
          </Link>
        </GlassCard>
      ) : error ? (
        <ErrorRetry message={error} onRetry={loadPost} />
      ) : post ? (
        <article className="space-y-8">
          <GlassCard className="space-y-6 p-6 sm:p-10">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs text-[#94a3b8]">
                <Calendar className="h-3.5 w-3.5" strokeWidth={1.6} />
                {formatDate(post.createdAt)}
              </span>
              {Array.isArray(post.tags) && post.tags.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-medium text-cyan-200"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>

            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-[#f8fafc] sm:text-4xl">
              {post.title}
            </h1>

            <p className="border-l-2 border-cyan-400/50 pl-4 text-base italic leading-7 text-[#cbd5e1]">
              {post.excerpt}
            </p>

            <div className="whitespace-pre-line border-t border-white/[0.08] pt-6 text-base leading-8 text-[#e2e8f0]">
              {post.content}
            </div>
          </GlassCard>

          <AttachmentGallery attachments={post.attachments || []} />
        </article>
      ) : null}
    </div>
  );
}

export default BlogDetailPage;
