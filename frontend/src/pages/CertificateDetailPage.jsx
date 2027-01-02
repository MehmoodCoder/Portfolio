import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Award, Calendar, ExternalLink } from "lucide-react";
import { publicApi, extractApiError } from "../services/api.js";
import GlassCard from "../Components/common/GlassCard.jsx";
import { Skeleton } from "../Components/common/Skeleton.jsx";
import ErrorRetry from "../Components/common/ErrorRetry.jsx";
import AttachmentGallery from "../Components/common/AttachmentGallery.jsx";

export function CertificateDetailPage() {
  const { id } = useParams();
  const [cert, setCert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  const loadCert = useCallback(async () => {
    setLoading(true);
    setError("");
    setNotFound(false);
    try {
      const { data } = await publicApi.getCertificateById(id);
      setCert(data || null);
    } catch (err) {
      if (err.response?.status === 404 || err.statusCode === 404) {
        setNotFound(true);
      } else {
        setError(extractApiError(err, "Unable to load certificate details."));
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadCert();
  }, [loadCert]);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <Link
        to="/certificates"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#94a3b8] transition-colors hover:text-cyan-300"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
        Back to Certificates
      </Link>

      {loading ? (
        <GlassCard className="space-y-4 p-6 sm:p-8">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-80 w-full rounded-2xl" />
        </GlassCard>
      ) : notFound ? (
        <GlassCard className="p-10 text-center">
          <h1 className="font-display text-2xl font-bold text-[#f8fafc]">
            Certificate not found
          </h1>
          <Link
            to="/certificates"
            className="prism-button-primary mt-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            Browse Certificates
          </Link>
        </GlassCard>
      ) : error ? (
        <ErrorRetry message={error} onRetry={loadCert} />
      ) : cert ? (
        <article className="space-y-8">
          <GlassCard className="space-y-5 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-400/25 bg-blue-500/10 text-blue-300">
                <Award className="h-5 w-5" strokeWidth={1.6} />
              </span>
              <div>
                <p className="text-sm font-medium text-cyan-300">{cert.issuer}</p>
                <p className="inline-flex items-center gap-1.5 text-xs text-[#94a3b8]">
                  <Calendar className="h-3.5 w-3.5" strokeWidth={1.6} />
                  Issued {cert.issueDate}
                </p>
              </div>
            </div>

            <h1 className="font-display text-3xl font-bold tracking-tight text-[#f8fafc] sm:text-4xl">
              {cert.title}
            </h1>

            {Array.isArray(cert.tags) && cert.tags.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {cert.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-[#cbd5e1]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            ) : null}

            {cert.credentialUrl ? (
              <div className="pt-2">
                <a
                  href={cert.credentialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="prism-button-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
                >
                  <ExternalLink className="h-4 w-4" strokeWidth={1.6} />
                  Verify Credential
                </a>
              </div>
            ) : null}
          </GlassCard>

          <AttachmentGallery attachments={cert.attachments || []} />
        </article>
      ) : null}
    </div>
  );
}

export default CertificateDetailPage;
