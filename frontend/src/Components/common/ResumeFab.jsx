import { useCallback, useState } from "react";
import { Download, ExternalLink, FileUser, Loader2, Image } from "lucide-react";
import { publicApi, extractApiError } from "../../services/api.js";
import Modal from "./Modal.jsx";
import Skeleton from "./Skeleton.jsx";
import EmptyState from "./EmptyState.jsx";

/**
 * Bottom-right floating Resume preview & download button.
 * Uses `z-20` so it always stays behind the Navbar / mobile drawer (`z-50`).
 */
export function ResumeFab() {
  const [open, setOpen] = useState(false);
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [emptyMessage, setEmptyMessage] = useState("");

  const loadResume = useCallback(async () => {
    setLoading(true);
    setEmptyMessage("");
    try {
      const { data } = await publicApi.getActiveResume();
      if (data?.file?.url) {
        setResume(data);
      } else {
        setResume(null);
        setEmptyMessage("No resume published yet - check back soon.");
      }
    } catch (err) {
      setResume(null);
      if (err.response?.status === 404 || err.statusCode === 404) {
        setEmptyMessage("No resume published yet - check back soon.");
      } else {
        setEmptyMessage(
          extractApiError(err, "Resume is currently unavailable. Please check back soon.")
        );
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const handleOpen = () => {
    setOpen(true);
    if (!resume && !loading) {
      loadResume();
    }
  };

  const pdfUrl = resume?.file?.url || "";
  const fileName = resume?.file?.fileName || "Mehmood-Hassan-Resume.pdf";
  const mimeType = resume?.file?.mimeType || "";

  const renderResumeContent = () => {
    if (!pdfUrl) return null;

    // PDF files - render with iframe + Open/Download
    if (mimeType === "application/pdf") {
      return (
        <div className="space-y-4">
          {resume.description ? (
            <div className="rounded-xl border border-cyan-400/20 bg-cyan-500/[0.06] p-4 text-sm leading-relaxed text-[#cbd5e1]">
              {resume.description}
            </div>
          ) : null}

          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#050713]">
            <iframe
              src={pdfUrl}
              title={resume.title || "Resume PDF"}
              className="h-[60vh] min-h-[380px] w-full"
            />
          </div>
        </div>
      );
    }

    // Image files (PNG, JPG, JPEG) - render with <img>
    if (mimeType.startsWith("image/")) {
      return (
        <div className="space-y-4">
          {resume.description ? (
            <div className="rounded-xl border border-cyan-400/20 bg-cyan-500/[0.06] p-4 text-sm leading-relaxed text-[#cbd5e1]">
              {resume.description}
            </div>
          ) : null}

          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#050713]">
            <img
              src={pdfUrl}
              alt={resume.title || "Resume image"}
              className="h-[60vh] min-h-[380px] w-full object-contain"
              style={{ objectFit: "contain" }}
            />
          </div>
        </div>
      );
    }

    // Fallback for other types - show link with Open/Download
    return (
      <div className="space-y-4">
        {resume.description ? (
          <div className="rounded-xl border border-cyan-400/20 bg-cyan-500/[0.06] p-4 text-sm leading-relaxed text-[#cbd5e1]">
            {resume.description}
          </div>
        ) : null}

        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#050713]">
          <a
            href={pdfUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-medium text-[#cbd5e1] transition-colors hover:border-white/30 hover:text-white"
          >
            <ExternalLink className="h-4 w-4" strokeWidth={1.6} />
            Open in Tab
          </a>
          <a
            href={pdfUrl}
            download={fileName}
            className="prism-button-primary inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium"
          >
            <Download className="h-4 w-4" strokeWidth={1.6} />
            Download
          </a>
        </div>
      </div>
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        aria-label="Preview or download resume"
        className="group fixed bottom-5 right-5 z-20 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0d1429]/80 px-4 py-2.5 text-sm font-medium text-[#f8fafc] shadow-[0_10px_30px_rgba(0,0,0,0.45)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:border-cyan-400/50 hover:bg-[#111c3a]/90 hover:shadow-[0_14px_34px_rgba(34,211,238,0.2)]"
      >
        <FileUser
          className="h-4 w-4 text-cyan-300 transition-transform duration-300 group-hover:scale-110"
          strokeWidth={1.6}
        />
        <span>Resume</span>
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={resume?.title || "Resume Preview"}
        subtitle={
          resume?.description
            ? "Preview summary - shown here only and not embedded inside the PDF."
            : "Latest published resume"
        }
        size="xl"
        footer={
          pdfUrl ? (
            <div className="space-y-3">
              <a
                href={pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-medium text-[#cbd5e1] transition-colors hover:border-white/30 hover:text-white"
              >
                <ExternalLink className="h-4 w-4" strokeWidth={1.6} />
                Open in Tab
              </a>
              <a
                href={pdfUrl}
                download={fileName}
                className="prism-button-primary inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium"
              >
                <Download className="h-4 w-4" strokeWidth={1.6} />
                Download
              </a>
            </div>
          ) : null
        }
      >
        {loading ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-[#94a3b8]">
              <Loader2 className="h-4 w-4 animate-spin text-cyan-300" strokeWidth={1.6} />
              Loading resume preview...
            </div>
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-[420px] w-full rounded-xl" />
          </div>
        ) : !pdfUrl ? (
          <EmptyState
            icon={FileUser}
            title="Resume unavailable"
            description={emptyMessage || "No resume published yet — check back soon."}
          />
        ) : (
          <div className="space-y-4">
            {renderResumeContent()}
          </div>
        )}
      </Modal>
    </>
  );
}

export default ResumeFab;