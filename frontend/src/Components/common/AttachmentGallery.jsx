import { useState } from "react";
import { Download, ExternalLink, FileText, Maximize2 } from "lucide-react";
import { formatFileSize } from "../../utils/format.js";
import Modal from "./Modal.jsx";

function buildPdfPreviewUrl(url = "") {
  if (!url || url.includes("#")) return url;
  return `${url}#view=FitH`;
}

export function AttachmentGallery({ attachments = [], demoVideo = null }) {
  const [lightboxImage, setLightboxImage] = useState(null);

  const images = attachments.filter((item) => item?.mimeType?.startsWith("image/"));
  const documents = attachments.filter((item) => !item?.mimeType?.startsWith("image/"));

  if (images.length === 0 && documents.length === 0 && !demoVideo?.url) {
    return null;
  }

  return (
    <div className="w-full max-w-full space-y-8 overflow-x-hidden">
      {demoVideo?.url ? (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#f8fafc]">
            Demo Video
          </h2>
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#050713] shadow-xl">
            <video
              controls
              preload="metadata"
              playsInline
              className="aspect-video w-full bg-black object-contain"
              src={demoVideo.url}
            >
              Your browser does not support video playback.
            </video>
          </div>
        </section>
      ) : null}

      {images.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-semibold text-[#f8fafc]">
            Gallery ({images.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {images.map((item) => (
              <button
                key={item._id || item.publicId || item.url}
                type="button"
                onClick={() => setLightboxImage(item)}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d1429]/60 text-left transition-all duration-300 hover:border-cyan-400/40"
              >
                <img
                  src={item.url}
                  alt={item.fileName || "Attachment preview"}
                  className="aspect-video w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <span className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-[#050713]/75 text-white opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100">
                  <Maximize2 className="h-4 w-4" strokeWidth={1.6} />
                </span>
                <div className="flex items-center justify-between gap-2 border-t border-white/[0.08] px-4 py-2.5 text-xs text-[#94a3b8]">
                  <span className="truncate">{item.fileName}</span>
                  <span className="shrink-0">{formatFileSize(item.fileSize)}</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {documents.length > 0 ? (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-[#f8fafc]">
            Documents ({documents.length})
          </h2>
          <div className="space-y-5">
            {documents.map((doc) => {
              const isPdf = doc.mimeType === "application/pdf";
              return (
                <div
                  key={doc._id || doc.publicId || doc.url}
                  className="w-full max-w-full overflow-hidden rounded-2xl border border-white/10 bg-[#0d1429]/65 backdrop-blur-md"
                >
                  <div className="flex flex-col gap-3 border-b border-white/[0.08] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <FileText className="h-4 w-4 shrink-0 text-cyan-300" strokeWidth={1.6} />
                      <span className="truncate text-sm font-medium text-[#f8fafc]">
                        {doc.fileName}
                      </span>
                      <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-[#94a3b8]">
                        {formatFileSize(doc.fileSize)}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-[#cbd5e1] transition-colors hover:border-cyan-400/40 hover:text-white"
                      >
                        <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.6} />
                        Open
                      </a>
                      <a
                        href={doc.url}
                        download={doc.fileName}
                        className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-medium text-cyan-200 transition-colors hover:bg-cyan-500/20 hover:text-white"
                      >
                        <Download className="h-3.5 w-3.5" strokeWidth={1.6} />
                        Download
                      </a>
                    </div>
                  </div>
                  {isPdf ? (
                    <iframe
                      src={buildPdfPreviewUrl(doc.url)}
                      title={doc.fileName}
                      className="block h-[65vh] min-h-[420px] w-full max-w-full bg-[#050713]"
                    />
                  ) : (
                    <div className="px-4 py-6 text-center text-sm text-[#94a3b8]">
                      Inline preview is available for PDFs. Use Open or Download to view this document.
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      <Modal
        open={Boolean(lightboxImage)}
        onClose={() => setLightboxImage(null)}
        title={lightboxImage?.fileName || "Image Preview"}
        size="xl"
        footer={
          lightboxImage?.url ? (
            <a
              href={lightboxImage.url}
              target="_blank"
              rel="noreferrer"
              className="prism-button-primary inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium"
            >
              <ExternalLink className="h-4 w-4" strokeWidth={1.6} />
              Open Full Size
            </a>
          ) : null
        }
      >
        {lightboxImage?.url ? (
          <img
            src={lightboxImage.url}
            alt={lightboxImage.fileName}
            className="mx-auto max-h-[70vh] w-auto rounded-xl object-contain"
          />
        ) : null}
      </Modal>
    </div>
  );
}

export default AttachmentGallery;