import { Award } from "lucide-react";
import { adminApi } from "../../services/api.js";
import CrudManager from "../../Components/admin/CrudManager.jsx";

export function CertificatesAdminPage() {
  return (
    <CrudManager
      title="Certificates"
      subtitle="Upload and manage verified certificates with multi-image or PDF attachments."
      entityLabel="Certificate"
      deleteType="certificate"
      icon={Award}
      listFn={adminApi.listCertificates}
      createFn={adminApi.createCertificate}
      updateFn={adminApi.updateCertificate}
      attachmentMode="multiple"
      attachmentRequired
      fields={[
        { name: "title", label: "Title", required: true, placeholder: "Full-Stack Web Development" },
        { name: "issuer", label: "Issuer", required: true, placeholder: "Dev Weekends" },
        { name: "issueDate", label: "Issue Date", required: true, placeholder: "2026-08" },
        { name: "credentialUrl", label: "Credential URL (optional)", placeholder: "https://..." },
        { name: "tags", label: "Tags (optional, comma-separated)", placeholder: "mern, backend" },
        { name: "isVisible", label: "Visible on Public Portfolio", type: "checkbox" },
      ]}
      columns={[
        {
          key: "title",
          label: "Certificate",
          render: (item) => (
            <div className="min-w-0">
              <p className="truncate font-semibold text-[#f8fafc]">{item.title}</p>
              <p className="truncate text-xs text-[#94a3b8]">{item.issuer}</p>
            </div>
          ),
        },
        {
          key: "issueDate",
          label: "Issued",
          render: (item) => <span className="text-xs">{item.issueDate}</span>,
        },
        {
          key: "attachments",
          label: "Files",
          render: (item) => (
            <span className="text-xs text-[#94a3b8]">
              {item.attachments?.length || 0} file{(item.attachments?.length || 0) === 1 ? "" : "s"}
            </span>
          ),
        },
      ]}
      getInitialValues={() => ({
        title: "",
        issuer: "",
        issueDate: "",
        credentialUrl: "",
        tags: "",
        isVisible: false,
      })}
      itemToValues={(item) => ({
        title: item.title || "",
        issuer: item.issuer || "",
        issueDate: item.issueDate || "",
        credentialUrl: item.credentialUrl || "",
        tags: (item.tags || []).join(", "),
        isVisible: Boolean(item.isVisible),
      })}
      buildPayload={({ values, newFiles, removedIds }) => {
        const fd = new FormData();
        fd.append("title", values.title);
        fd.append("issuer", values.issuer);
        fd.append("issueDate", values.issueDate);
        fd.append("credentialUrl", values.credentialUrl || "");
        fd.append("tags", values.tags || "");
        fd.append("isVisible", String(Boolean(values.isVisible)));
        if (removedIds.length > 0) fd.append("removeAttachmentIds", JSON.stringify(removedIds));
        for (const file of newFiles) fd.append("attachments", file);
        return fd;
      }}
      getPreviewContent={(item) => ({
        title: item.title,
        subtitle: `${item.issuer} · ${item.issueDate}`,
        body: item.credentialUrl ? `Credential: ${item.credentialUrl}` : "",
        attachments: item.attachments || [],
      })}
    />
  );
}

export default CertificatesAdminPage;
