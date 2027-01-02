import { Briefcase } from "lucide-react";
import { adminApi } from "../../services/api.js";
import CrudManager from "../../Components/admin/CrudManager.jsx";

export function ExperienceAdminPage() {
  return (
    <CrudManager
      title="Experience"
      subtitle="Manage fellowships, internships, and roles with multiple LOR, IL, PDF, or image attachments."
      entityLabel="Experience"
      deleteType="experience"
      icon={Briefcase}
      listFn={adminApi.listExperience}
      createFn={adminApi.createExperience}
      updateFn={adminApi.updateExperience}
      attachmentMode="multiple"
      attachmentRequired={false}
      fields={[
        { name: "roleTitle", label: "Role Title", required: true, placeholder: "MERN Stack Intern" },
        { name: "organization", label: "Organization", required: true, placeholder: "GrowthLift Digital" },
        { name: "duration", label: "Duration", required: true, placeholder: "Jun 2026 – Sep 2026" },
        { name: "summary", label: "Summary", type: "textarea", rows: 5, required: true, placeholder: "Key responsibilities, deliverables, and impact..." },
        { name: "isVisible", label: "Visible on Public Portfolio", type: "checkbox" },
      ]}
      columns={[
        {
          key: "role",
          label: "Role",
          render: (item) => (
            <div className="min-w-0">
              <p className="truncate font-semibold text-[#f8fafc]">{item.roleTitle}</p>
              <p className="truncate text-xs text-[#94a3b8]">{item.organization}</p>
            </div>
          ),
        },
        {
          key: "duration",
          label: "Duration",
          render: (item) => <span className="text-xs">{item.duration}</span>,
        },
        {
          key: "attachments",
          label: "Docs / Images",
          render: (item) => (
            <span className="text-xs text-[#94a3b8]">
              {item.attachments?.length || 0} file{(item.attachments?.length || 0) === 1 ? "" : "s"}
            </span>
          ),
        },
      ]}
      getInitialValues={() => ({
        roleTitle: "",
        organization: "",
        duration: "",
        summary: "",
        isVisible: false,
      })}
      itemToValues={(item) => ({
        roleTitle: item.roleTitle || "",
        organization: item.organization || "",
        duration: item.duration || "",
        summary: item.summary || "",
        isVisible: Boolean(item.isVisible),
      })}
      buildPayload={({ values, newFiles, removedIds }) => {
        const fd = new FormData();
        fd.append("roleTitle", values.roleTitle);
        fd.append("organization", values.organization);
        fd.append("duration", values.duration);
        fd.append("summary", values.summary);
        fd.append("isVisible", String(Boolean(values.isVisible)));
        if (removedIds.length > 0) fd.append("removeAttachmentIds", JSON.stringify(removedIds));
        for (const file of newFiles) fd.append("attachments", file);
        return fd;
      }}
      getPreviewContent={(item) => ({
        title: item.roleTitle,
        subtitle: `${item.organization} · ${item.duration}`,
        body: item.summary,
        attachments: item.attachments || [],
      })}
    />
  );
}

export default ExperienceAdminPage;
