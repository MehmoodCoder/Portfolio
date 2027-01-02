import { FileUser } from "lucide-react";
import { adminApi } from "../../services/api.js";
import CrudManager from "../../Components/admin/CrudManager.jsx";
import { formatFileSize } from "../../utils/format.js";

export function ResumesAdminPage() {
  return (
    <CrudManager
      title="Resume"
      subtitle="Upload resume PDFs with a preview-only summary description. The most recent visible resume is served publicly."
      entityLabel="Resume"
      deleteType="resume"
      icon={FileUser}
      listFn={adminApi.listResumes}
      createFn={adminApi.createResume}
      updateFn={adminApi.updateResume}
      attachmentMode="single-pdf"
      attachmentRequired
      fields={[
        { name: "title", label: "Title", required: true, placeholder: "Mehmood Hassan — Full-Stack Resume (2026)" },
        {
          name: "description",
          label: "Preview-Only Description",
          type: "textarea",
          rows: 4,
          required: true,
          placeholder: "Short summary shown inside the preview modal only (not embedded inside the PDF).",
        },
        { name: "isVisible", label: "Visible on Public Portfolio", type: "checkbox" },
      ]}
      columns={[
        {
          key: "title",
          label: "Resume",
          render: (item) => (
            <div className="min-w-0">
              <p className="truncate font-semibold text-[#f8fafc]">{item.title}</p>
              <p className="truncate text-xs text-[#94a3b8]">
                {item.file?.fileName || "PDF"}
              </p>
            </div>
          ),
        },
        {
          key: "size",
          label: "Size",
          render: (item) => (
            <span className="text-xs text-[#94a3b8]">
              {formatFileSize(item.file?.fileSize) || "—"}
            </span>
          ),
        },
        {
          key: "uploadedBy",
          label: "Uploaded By",
          render: (item) => (
            <span className="text-xs text-[#cbd5e1]">
              {item.uploadedBy?.name || "—"}
            </span>
          ),
        },
      ]}
      getInitialValues={() => ({
        title: "",
        description: "",
        isVisible: false,
      })}
      itemToValues={(item) => ({
        title: item.title || "",
        description: item.description || "",
        isVisible: Boolean(item.isVisible),
      })}
      buildPayload={({ values, newFiles }) => {
        const fd = new FormData();
        fd.append("title", values.title);
        fd.append("description", values.description);
        fd.append("isVisible", String(Boolean(values.isVisible)));
        if (newFiles[0]) fd.append("file", newFiles[0]);
        return fd;
      }}
      getPreviewContent={(item) => ({
        title: item.title,
        subtitle: item.file?.fileName || "Resume PDF",
        body: item.description,
        attachments: item.file ? [item.file] : [],
      })}
    />
  );
}

export default ResumesAdminPage;