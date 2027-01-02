import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Award, Calendar, ExternalLink } from "lucide-react";
import { publicApi } from "../services/api.js";
import GlassCard from "../Components/common/GlassCard.jsx";
import Pagination from "../Components/common/Pagination.jsx";
import { CardSkeleton } from "../Components/common/Skeleton.jsx";
import EmptyState from "../Components/common/EmptyState.jsx";

export function CertificatesPage() {
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 9, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadCertificates = useCallback(async (targetPage = 1) => {
    setLoading(true);
    try {
      const { data, meta: responseMeta } = await publicApi.getCertificates({
        page: targetPage,
        limit: 9,
      });
      setItems(Array.isArray(data) ? data : []);
      if (responseMeta) setMeta(responseMeta);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCertificates(page);
  }, [page, loadCertificates]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300">
          Credentials
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-[#f8fafc] sm:text-4xl">
          Certificates
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#94a3b8] sm:text-base">
          Verified certifications, fellowships, and technical achievements.
        </p>
      </div>

      {loading ? (
        <CardSkeleton count={6} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No certificates published yet"
          description="No certificates published yet — check back soon."
        />
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((cert, idx) => {
              const thumb = cert.attachments?.find((a) => a.resourceType === "image")?.url;
              return (
                <motion.div
                  key={cert._id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                  className="h-full"
                >
                  <GlassCard hover className="group flex h-full flex-col overflow-hidden">
                    <div className="aspect-video w-full overflow-hidden border-b border-white/[0.08] bg-[#080d1d]">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={cert.title}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-blue-600/15 to-indigo-600/15 text-blue-300/80">
                          <Award className="h-12 w-12" strokeWidth={1.3} />
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex-1">
                        <h2 className="font-display text-lg font-semibold text-[#f8fafc] transition-colors group-hover:text-cyan-200">
                          {cert.title}
                        </h2>
                        <p className="mt-1 text-sm font-medium text-cyan-300">
                          {cert.issuer}
                        </p>
                        <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#94a3b8]">
                          <Calendar className="h-3.5 w-3.5" strokeWidth={1.6} />
                          {cert.issueDate}
                        </p>
                        {Array.isArray(cert.tags) && cert.tags.length > 0 ? (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {cert.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-[#cbd5e1]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        ) : null}
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-4">
                        {cert.credentialUrl ? (
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-[#cbd5e1] transition-colors hover:text-cyan-300"
                          >
                            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.6} />
                            Credential
                          </a>
                        ) : (
                          <span />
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

export default CertificatesPage;
