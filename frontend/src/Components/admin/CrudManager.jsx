
import { useCallback, useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Eye,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { adminApi, extractApiError } from "../../services/api.js";
import GlassCard from "../common/GlassCard.jsx";
import Modal from "../common/Modal.jsx";
import Pagination from "../common/Pagination.jsx";
import { TableSkeleton } from "../common/Skeleton.jsx";
import EmptyState from "../common/EmptyState.jsx";
import ErrorRetry from "../common/ErrorRetry.jsx";
import AttachmentGallery from "../common/AttachmentGallery.jsx";
import {
  AdminPageHeader,
  AttachmentInput,
  ConfirmModal,
  StatusPill,
  ToastBanner,
  ToggleSwitch,
} from "./AdminUi.jsx";
import { formatDate, formatFileSize } from "../../utils/format.js";

async function uploadSignedVideo(file) {
  const { data: sig } = await adminApi.getUploadSignature({
    subfolder: "projects/videos",
    resourceType: "video",
  });

  const body = new FormData();
  body.append("file", file);
  body.append("api_key", sig.apiKey);
  body.append("timestamp", String(sig.timestamp));
  body.append("signature", sig.signature);
  body.append("folder", sig.folder);

  const endpoint = `https://api.cloudinary.com/v1_1/${sig.cloudName}/video/upload`;
  const res = await fetch(endpoint, { method: "POST", body });
  const json = await res.json();
  if (!res.ok || !json.secure_url) {
    throw new Error(json?.error?.message || "Cloudinary video upload failed");
  }

  return {
    url: json.secure_url,
    publicId: json.public_id,
    resourceType: "video",
    mimeType: file.type,
    fileName: file.name,
    fileSize: file.size || json.bytes,
  };
}

export function CrudManager({
  title,
  subtitle,
  entityLabel,
  deleteType,
  icon,
  listFn,
  createFn,
  updateFn,
  fields,
  columns,
  supportsPin = false,
  attachmentMode = "none",
  attachmentRequired = false,
  supportsDemoVideo = false,
  getInitialValues,
  itemToValues,
  buildPayload,
  getPreviewContent,
}) {
  const { isOwner, sidebarCollapsed = false } = useOutletContext();
  const modalOffsetClass = sidebarCollapsed ? "lg:pl-[84px]" : "lg:pl-[256px]";

  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [values, setValues] = useState(() => getInitialValues());
  const [newFiles, setNewFiles] = useState([]);
  const [removedIds, setRemovedIds] = useState([]);
  const [videoFile, setVideoFile] = useState(null);
  const [removeDemoVideo, setRemoveDemoVideo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [previewItem, setPreviewItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadItems = useCallback(
    async (targetPage = 1) => {
      setLoading(true);
      setError("");
      try {
        const { data, meta: responseMeta } = await listFn({
          page: targetPage,
          limit: 10,
        });
        setItems(Array.isArray(data) ? data : []);
        if (responseMeta) setMeta(responseMeta);
      } catch (err) {
        setError(extractApiError(err, `Unable to load ${title.toLowerCase()}.`));
      } finally {
        setLoading(false);
      }
    },
    [listFn, title]
  );

  useEffect(() => {
    loadItems(page);
  }, [page, loadItems]);

  const openCreate = () => {
    setEditingItem(null);
    setValues(getInitialValues());
    setNewFiles([]);
    setRemovedIds([]);
    setVideoFile(null);
    setRemoveDemoVideo(false);
    setFormError("");
    setModalOpen(true);
  };

  const openUpdate = (item) => {
    setEditingItem(item);
    setValues(itemToValues(item));
    setNewFiles([]);
    setRemovedIds([]);
    setVideoFile(null);
    setRemoveDemoVideo(false);
    setFormError("");
    setModalOpen(true);
  };

  const handleToggleRemoveExisting = (id) => {
    setRemovedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;
    setFormError("");

    const existingList = editingItem?.attachments || [];
    const keptCount = existingList.filter(
      (a) => !removedIds.includes(String(a._id || a.publicId))
    ).length;

    if (attachmentMode === "multiple" && attachmentRequired && keptCount + newFiles.length < 1) {
      setFormError("Please keep or upload at least 1 attachment.");
      return;
    }

    if (attachmentMode === "single-pdf" && !editingItem && newFiles.length < 1) {
      setFormError("A PDF resume file is required.");
      return;
    }

    setSaving(true);
    try {
      let uploadedDemoVideo = null;
      if (supportsDemoVideo && videoFile) {
        uploadedDemoVideo = await uploadSignedVideo(videoFile);
      }

      const formData = buildPayload({
        values,
        editingItem,
        newFiles,
        removedIds,
        uploadedDemoVideo,
        removeDemoVideo,
      });

      if (editingItem) {
        await updateFn(editingItem._id, formData);
        setNotice({ type: "success", message: `${entityLabel} updated successfully.` });
      } else {
        await createFn(formData);
        setNotice({ type: "success", message: `${entityLabel} created successfully.` });
      }

      setModalOpen(false);
      await loadItems(editingItem ? page : 1);
      if (!editingItem) setPage(1);
    } catch (err) {
      setFormError(extractApiError(err, `Failed to save ${entityLabel.toLowerCase()}.`));
    } finally {
      setSaving(false);
    }
  };

  const handleInlineToggle = async (item, field) => {
    const nextValue = !item[field];
    const formData = new FormData();
    formData.append(field, String(nextValue));

    setItems((prev) =>
      prev.map((row) => (row._id === item._id ? { ...row, [field]: nextValue } : row))
    );

    try {
      await updateFn(item._id, formData);
      setNotice({
        type: "success",
        message: `${entityLabel} ${field === "isVisible" ? (nextValue ? "set visible" : "hidden") : nextValue ? "pinned" : "unpinned"}.`,
      });
    } catch (err) {
      setItems((prev) =>
        prev.map((row) => (row._id === item._id ? { ...row, [field]: !nextValue } : row))
      );
      setNotice({
        type: "error",
        message: extractApiError(err, "Failed to update status."),
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      const { data } = await adminApi.deleteContent(deleteType, deleteTarget._id);
      setNotice({
        type: "success",
        message: data?.pendingApproval
          ? "Deletion request sent for owner approval."
          : `${entityLabel} permanently deleted.`,
      });
      setDeleteTarget(null);
      await loadItems(page);
    } catch (err) {
      setNotice({
        type: "error",
        message: extractApiError(err, "Delete action failed."),
      });
    } finally {
      setDeleting(false);
    }
  };

  const filteredItems = search.trim()
    ? items.filter((item) =>
      JSON.stringify(item).toLowerCase().includes(search.trim().toLowerCase())
    )
    : items;

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-[#080d1d]/80 px-3.5 py-2.5 text-sm text-[#f8fafc] placeholder:text-[#64748b] outline-none transition-colors focus:border-cyan-400/55";

  const previewData = previewItem ? getPreviewContent(previewItem) : null;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={title}
        subtitle={subtitle}
        action={
          <button
            type="button"
            onClick={openCreate}
            className="prism-button-primary inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" strokeWidth={1.8} />
            Create {entityLabel}
          </button>
        }
      />

      <ToastBanner notice={notice} onDismiss={() => setNotice(null)} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94a3b8]"
            strokeWidth={1.6}
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${title.toLowerCase()}...`}
            className="w-full rounded-full border border-white/10 bg-[#0d1429]/70 py-2 pl-10 pr-4 text-sm text-[#f8fafc] placeholder:text-[#64748b] outline-none focus:border-cyan-400/50"
          />
        </div>
        <span className="text-xs text-[#94a3b8]">
          {meta.total ?? items.length} total record{(meta.total ?? items.length) === 1 ? "" : "s"}
        </span>
      </div>

      {loading ? (
        <TableSkeleton rows={5} columns={columns.length + (supportsPin ? 5 : 4)} />
      ) : error ? (
        <ErrorRetry message={error} onRetry={() => loadItems(page)} />
      ) : filteredItems.length === 0 ? (
        <EmptyState
          icon={icon}
          title={`No ${title.toLowerCase()} yet`}
          description={`Click "+ Create ${entityLabel}" to add your first record.`}
        />
      ) : (
        <>
          <GlassCard className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-white/[0.08] bg-[#080d1d]/75 text-xs uppercase tracking-wider text-[#94a3b8]">
                  <tr>
                    {columns.map((col) => (
                      <th key={col.key} className="px-4 py-3.5 font-semibold">
                        {col.label}
                      </th>
                    ))}
                    <th className="px-4 py-3.5 font-semibold">Status</th>
                    <th className="px-4 py-3.5 font-semibold">Visible</th>
                    {supportsPin ? (
                      <th className="px-4 py-3.5 font-semibold">Pinned</th>
                    ) : null}
                    <th className="px-4 py-3.5 font-semibold">Updated</th>
                    <th className="px-4 py-3.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredItems.map((item) => (
                    <tr
                      key={item._id}
                      className="transition-colors hover:bg-white/[0.03]"
                    >
                      {columns.map((col) => (
                        <td key={col.key} className="px-4 py-3.5 text-[#cbd5e1]">
                          {col.render(item)}
                        </td>
                      ))}
                      <td className="px-4 py-3.5">
                        <StatusPill status={item.status} />
                      </td>
                      <td className="px-4 py-3.5">
                        <ToggleSwitch
                          checked={item.isVisible}
                          onChange={() => handleInlineToggle(item, "isVisible")}
                          label={`Toggle visibility for ${entityLabel}`}
                        />
                      </td>
                      {supportsPin ? (
                        <td className="px-4 py-3.5">
                          <ToggleSwitch
                            checked={item.isPinned}
                            onChange={() => handleInlineToggle(item, "isPinned")}
                            label={`Toggle pinned for ${entityLabel}`}
                          />
                        </td>
                      ) : null}
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-[#94a3b8]">
                        {formatDate(item.updatedAt || item.createdAt)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPreviewItem(item)}
                            title="Preview"
                            aria-label="Preview"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#cbd5e1] transition-colors hover:border-cyan-400/45 hover:text-cyan-200"
                          >
                            <Eye className="h-4 w-4" strokeWidth={1.6} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openUpdate(item)}
                            title="Update"
                            aria-label="Update"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#cbd5e1] transition-colors hover:border-blue-400/45 hover:text-blue-200"
                          >
                            <Pencil className="h-4 w-4" strokeWidth={1.6} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            title={isOwner ? "Delete" : "Request Delete"}
                            aria-label="Delete"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#cbd5e1] transition-colors hover:border-rose-400/45 hover:bg-rose-500/10 hover:text-rose-200"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>

          <Pagination
            page={meta.page || page}
            totalPages={meta.totalPages || 1}
            total={meta.total}
            limit={meta.limit}
            onPageChange={(next) => setPage(next)}
          />
        </>
      )}

      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={editingItem ? `Update ${entityLabel}` : `Create ${entityLabel}`}
        subtitle={
          editingItem
            ? "Changes are saved directly to MongoDB and Cloudinary."
            : "New records default to hidden until you toggle visibility on."
        }
        size="lg"
        offsetClass={modalOffsetClass}
        footer={
          <>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              disabled={saving}
              className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-medium text-[#cbd5e1] hover:bg-white/[0.08] hover:text-white disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="crud-entity-form"
              disabled={saving}
              className="prism-button-primary inline-flex items-center gap-2 rounded-full px-6 py-2 text-sm font-semibold disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.7} /> : null}
              {editingItem ? "Save Changes" : `Create ${entityLabel}`}
            </button>
          </>
        }
      >
        <form id="crud-entity-form" onSubmit={handleSubmit} className="space-y-4">
          {fields.map((field) => (
            <div key={field.name} className="space-y-1.5">
              <label className="text-xs font-medium text-[#cbd5e1]">
                {field.label}
                {field.required ? <span className="ml-1 text-cyan-300">*</span> : null}
              </label>

              {field.type === "textarea" ? (
                <textarea
                  rows={field.rows || 4}
                  required={field.required}
                  placeholder={field.placeholder}
                  value={values[field.name] ?? ""}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                  }
                  className={`${inputClass} resize-y`}
                />
              ) : field.type === "checkbox" ? (
                <div className="pt-1">
                  <ToggleSwitch
                    checked={Boolean(values[field.name])}
                    onChange={(next) =>
                      setValues((prev) => ({ ...prev, [field.name]: next }))
                    }
                    label={field.label}
                  />
                </div>
              ) : (
                <input
                  type={field.type || "text"}
                  required={field.required}
                  placeholder={field.placeholder}
                  value={values[field.name] ?? ""}
                  disabled={field?.disabled || false}
                  onChange={(e) =>
                    setValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                  }
                  className={
                    field?.disabled
                      ? "w-full cursor-not-allowed rounded-xl border border-white/[0.06] bg-[#050814]/80 px-3.5 py-2.5 text-sm text-[#64748b] placeholder:text-[#475569] outline-none select-none"
                      : inputClass
                  }
                />
              )}

              {field.hint ? (
                <p className="text-[11px] text-[#94a3b8]">{field.hint}</p>
              ) : null}
            </div>
          ))}

          {attachmentMode === "multiple" ? (
            <AttachmentInput
              label={
                attachmentRequired
                  ? "Attachments * (at least 1 required)"
                  : "Attachments (optional — images, PDFs, LOR, IL, docs)"
              }
              multiple
              existing={editingItem?.attachments || []}
              removedIds={removedIds}
              onToggleRemoveExisting={handleToggleRemoveExisting}
              files={newFiles}
              onFilesChange={setNewFiles}
            />
          ) : null}

          {attachmentMode === "single-pdf" ? (
            <AttachmentInput
              label={editingItem ? "Replace Resume PDF (optional)" : "Resume PDF * (max 5 MB)"}
              hint="PDF only (application/pdf), maximum 5 MB."
              accept="application/pdf"
              multiple={false}
              existing={editingItem?.file ? [editingItem.file] : []}
              files={newFiles}
              onFilesChange={setNewFiles}
            />
          ) : null}

          {supportsDemoVideo ? (
            <div className="space-y-2 rounded-xl border border-white/10 bg-[#080d1d]/55 p-4">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-medium text-[#cbd5e1]">
                  Optional Demo Video (direct Cloudinary upload, max 25 MB)
                </label>
                {editingItem?.demoVideo && !removeDemoVideo ? (
                  <button
                    type="button"
                    onClick={() => setRemoveDemoVideo(true)}
                    className="text-xs text-rose-300 hover:underline"
                  >
                    Remove existing video
                  </button>
                ) : null}
              </div>

              {editingItem?.demoVideo && !removeDemoVideo && !videoFile ? (
                <p className="text-xs text-cyan-200">
                  Attached: {editingItem.demoVideo.fileName} ({formatFileSize(editingItem.demoVideo.fileSize)})
                </p>
              ) : null}

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-white/15 bg-white/[0.03] px-4 py-2 text-xs text-[#cbd5e1] hover:border-cyan-400/45 hover:text-white">
                <UploadCloud className="h-4 w-4 text-cyan-300" strokeWidth={1.6} />
                {videoFile ? `${videoFile.name} (${formatFileSize(videoFile.size)})` : "Choose MP4 / WebM video"}
                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    setVideoFile(f);
                    if (f) setRemoveDemoVideo(false);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
          ) : null}

          {formError ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
            >
              {formError}
            </div>
          ) : null}
        </form>
      </Modal>

      <Modal
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={previewData?.title || "Preview"}
        subtitle={previewData?.subtitle || ""}
        size="xl"
        offsetClass={modalOffsetClass}
      >
        {previewData ? (
          <div className="space-y-5">
            {previewData.body ? (
              <p className="whitespace-pre-line text-sm leading-7 text-[#cbd5e1]">
                {previewData.body}
              </p>
            ) : null}
            <AttachmentGallery
              attachments={previewData.attachments || []}
              demoVideo={previewData.demoVideo || null}
            />
          </div>
        ) : null}
      </Modal>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={isOwner ? `Delete ${entityLabel}?` : `Request ${entityLabel} Deletion?`}
        message={
          isOwner
            ? "This will permanently delete the record from MongoDB and clean up all associated Cloudinary assets under mh-portfolio/."
            : "As an admin, deleting hides this item immediately and submits a pending_delete request for owner approval."
        }
        confirmLabel={isOwner ? "Permanently Delete" : "Submit Delete Request"}
        loading={deleting}
      />
    </div>
  );
}

export default CrudManager;
