import { useRef } from "react";
import { CheckCircle2, Clock, FileText, Image as ImageIcon, Loader2, Trash2, UploadCloud, XCircle } from "lucide-react";
import Modal from "../common/Modal.jsx";
import { formatFileSize } from "../../utils/format.js";

export function ToggleSwitch({ checked, onChange, disabled = false, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={Boolean(checked)}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${checked
          ? "border-cyan-400/60 bg-gradient-to-r from-blue-600/80 to-cyan-500/80 shadow-[0_0_12px_rgba(34,211,238,0.3)]"
          : "border-white/15 bg-white/[0.08]"
        }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${checked ? "translate-x-5.5" : "translate-x-1"
          }`}
      />
    </button>
  );
}

export function StatusPill({ status }) {
  const map = {
    active: {
      label: "Active",
      className: "border-emerald-400/35 bg-emerald-500/12 text-emerald-300",
      icon: CheckCircle2,
    },
    pending_delete: {
      label: "Pending Delete",
      className: "border-amber-400/35 bg-amber-500/12 text-amber-200",
      icon: Clock,
    },
    pending: {
      label: "Pending",
      className: "border-amber-400/35 bg-amber-500/12 text-amber-200",
      icon: Clock,
    },
    approved: {
      label: "Approved",
      className: "border-emerald-400/35 bg-emerald-500/12 text-emerald-300",
      icon: CheckCircle2,
    },
    rejected: {
      label: "Rejected",
      className: "border-rose-400/35 bg-rose-500/12 text-rose-200",
      icon: XCircle,
    },
  };

  const cfg = map[status] || {
    label: status || "Unknown",
    className: "border-white/15 bg-white/[0.05] text-[#cbd5e1]",
    icon: Clock,
  };
  const Icon = cfg.icon;

  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${cfg.className}`}>
      <Icon className="h-3 w-3" strokeWidth={1.7} />
      {cfg.label}
    </span>
  );
}

export function RoleBadge({ role }) {
  const isOwner = role === "owner";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${isOwner
          ? "border-cyan-400/40 bg-cyan-500/15 text-cyan-200"
          : "border-indigo-400/35 bg-indigo-500/12 text-indigo-200"
        }`}
    >
      {role || "admin"}
    </span>
  );
}

export function AdminPageHeader({ title, subtitle, action = null }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#f8fafc] sm:text-3xl">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1 text-sm text-[#94a3b8]">{subtitle}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function ToastBanner({ notice, onDismiss }) {
  if (!notice?.message) return null;
  const isError = notice.type === "error";
  return (
    <div
      role={isError ? "alert" : "status"}
      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${isError
          ? "border-rose-500/35 bg-rose-500/10 text-rose-200"
          : "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
        }`}
    >
      <span>{notice.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="text-xs opacity-75 transition-opacity hover:opacity-100"
      >
        Dismiss
      </button>
    </div>
  );
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = "Confirm",
  danger = true,
  loading = false,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-medium text-[#cbd5e1] transition-colors hover:bg-white/[0.08] hover:text-white disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`inline-flex items-center gap-2 rounded-full border px-5 py-2 text-sm font-semibold transition-all disabled:opacity-50 ${danger
                ? "border-rose-400/50 bg-rose-500/20 text-rose-100 hover:bg-rose-500/30"
                : "border-cyan-400/50 bg-cyan-500/20 text-cyan-100 hover:bg-cyan-500/30"
              }`}
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.7} /> : null}
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-sm leading-6 text-[#cbd5e1]">{message}</p>
    </Modal>
  );
}

export function AttachmentInput({
  label = "Attachments",
  hint = "Images (JPEG/PNG/WebP, max 5 MB) or PDF/DOC/DOCX (max 10 MB).",
  accept = "image/jpeg,image/png,image/webp,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  multiple = true,
  existing = [],
  removedIds = [],
  onToggleRemoveExisting,
  files = [],
  onFilesChange,
}) {
  const inputRef = useRef(null);

  const handleSelect = (event) => {
    const selected = Array.from(event.target.files || []);
    if (selected.length === 0) return;
    onFilesChange(multiple ? [...files, ...selected] : [selected[0]]);
    event.target.value = "";
  };

  const removeNewFile = (index) => {
    onFilesChange(files.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-2.5">
      <label className="text-xs font-medium text-[#cbd5e1]">{label}</label>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#080d1d]/70 px-4 py-5 text-center transition-colors hover:border-cyan-400/45 hover:bg-cyan-500/[0.04]"
      >
        <UploadCloud className="mb-2 h-6 w-6 text-cyan-300" strokeWidth={1.6} />
        <span className="text-xs font-medium text-[#f8fafc]">
          Click to upload {multiple ? "files" : "file"}
        </span>
        <span className="mt-1 text-[11px] text-[#94a3b8]">{hint}</span>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={handleSelect}
        className="hidden"
      />

      {existing.length > 0 ? (
        <div className="space-y-1.5">
          <p className="text-[11px] font-medium text-[#94a3b8]">Existing files</p>
          {existing.map((item) => {
            const id = String(item._id || item.publicId);
            const marked = removedIds.includes(id);
            const isImage = item.resourceType === "image";
            return (
              <div
                key={id}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${marked
                    ? "border-rose-400/35 bg-rose-500/10 text-rose-200 line-through opacity-75"
                    : "border-white/10 bg-white/[0.03] text-[#cbd5e1]"
                  }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  {isImage ? (
                    <ImageIcon className="h-3.5 w-3.5 shrink-0 text-cyan-300" strokeWidth={1.6} />
                  ) : (
                    <FileText className="h-3.5 w-3.5 shrink-0 text-violet-300" strokeWidth={1.6} />
                  )}
                  <span className="truncate">{item.fileName}</span>
                  <span className="shrink-0 text-[10px] text-[#94a3b8]">
                    {formatFileSize(item.fileSize)}
                  </span>
                </div>
                {onToggleRemoveExisting ? (
                  <button
                    type="button"
                    onClick={() => onToggleRemoveExisting(id)}
                    className="shrink-0 rounded-lg border border-white/10 px-2 py-0.5 text-[11px] transition-colors hover:border-rose-400/45 hover:text-rose-200"
                  >
                    {marked ? "Keep" : "Remove"}
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}

      {files.length > 0 ? (
        <div className="space-y-1.5">
          <p className="text-[11px] font-medium text-cyan-300">Ready to upload</p>
          {files.map((file, idx) => (
            <div
              key={`${file.name}-${idx}`}
              className="flex items-center justify-between gap-2 rounded-xl border border-cyan-400/25 bg-cyan-500/[0.06] px-3 py-2 text-xs text-[#f8fafc]"
            >
              <div className="flex min-w-0 items-center gap-2">
                <FileText className="h-3.5 w-3.5 shrink-0 text-cyan-300" strokeWidth={1.6} />
                <span className="truncate">{file.name}</span>
                <span className="shrink-0 text-[10px] text-[#94a3b8]">
                  {formatFileSize(file.size)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => removeNewFile(idx)}
                aria-label={`Remove ${file.name}`}
                className="text-rose-300 hover:text-rose-200"
              >
                <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}