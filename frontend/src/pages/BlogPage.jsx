import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Calendar } from "lucide-react";
import { publicApi } from "../services/api.js";
import GlassCard from "../Components/common/GlassCard.jsx";
import Pagination from "../Components/common/Pagination.jsx";
import { CardSkeleton } from "../Components/common/Skeleton.jsx";
import EmptyState from "../Components/common/EmptyState.jsx";
import { formatDate } from "../utils/format.js";

export function BlogPage() {
  const [posts, setPosts] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 9, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadBlogs = useCallback(async (targetPage = 1) => {
    setLoading(true);
    try {
      const { data, meta: responseMeta } = await publicApi.getBlogs({
        page: targetPage,
        limit: 9,
      });
      setPosts(Array.isArray(data) ? data : []);
      if (responseMeta) setMeta(responseMeta);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBlogs(page);
  }, [page, loadBlogs]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300">
          Writing
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-[#f8fafc] sm:text-4xl">
          Blog
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#94a3b8] sm:text-base">
          Notes on full-stack engineering, debugging real deployments, and building clean interfaces.
        </p>
      </div>

      {loading ? (
        <CardSkeleton count={6} />
      ) : posts.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No articles published yet"
          description="No blog articles published yet — check back soon."
        />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, idx) => {
              const thumb = post.attachments?.find((a) => a.resourceType === "image")?.url;
              return (
                <motion.div
                  key={post._id || post.slug}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                  className="h-full"
                >
                  <GlassCard hover className="group flex h-full flex-col overflow-hidden">
                    {thumb ? (
                      <div className="aspect-video w-full overflow-hidden border-b border-white/[0.08] bg-[#080d1d]">
                        <img
                          src={thumb}
                          alt={post.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                    ) : null}

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex-1">
                        <p className="inline-flex items-center gap-1.5 text-xs text-[#94a3b8]">
                          <Calendar className="h-3.5 w-3.5" strokeWidth={1.6} />
                          {formatDate(post.createdAt)}
                        </p>
                        <h2 className="mt-2 font-display text-lg font-semibold text-[#f8fafc] transition-colors group-hover:text-cyan-200">
                          {post.title}
                        </h2>
                        <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#94a3b8]">
                          {post.excerpt}
                        </p>
                        {Array.isArray(post.tags) && post.tags.length > 0 ? (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {post.tags.map((tag) => (
                              <span key={tag} className="text-[11px] font-medium text-cyan-300/85">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div>

                      <div className="mt-5 border-t border-white/[0.06] pt-4">
                        <Link
                          to={`/blog/${post.slug}`}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 transition-all hover:gap-2 hover:text-cyan-200"
                        >
                          Read Article
                          <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.8} />
                        </Link>
                      </div>
                    </div>
                  </GlassCard>
                </motion.div>
              );
            })}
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
}

export default BlogPage;
