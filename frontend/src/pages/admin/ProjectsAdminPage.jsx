import { FolderKanban } from "lucide-react";
import { adminApi } from "../../services/api.js";
import CrudManager from "../../Components/admin/CrudManager.jsx";

export function ProjectsAdminPage() {
  return (
    <CrudManager
      title="Projects"
      subtitle="Manage portfolio projects, slugs, tech stacks, links, pinning, and media/video uploads."
      entityLabel="Project"
      deleteType="project"
      icon={FolderKanban}
      listFn={adminApi.listProjects}
      createFn={adminApi.createProject}
      updateFn={adminApi.updateProject}
      supportsPin
      attachmentMode="multiple"
      attachmentRequired
      supportsDemoVideo
      fields={[
        { name: "title", label: "Title", required: true, placeholder: "MH Portfolio" },
        { name: "slug", label: "Slug (auto-generated from title)", placeholder: "mh-portfolio", disabled: true },
        { name: "description", label: "Description", type: "textarea", rows: 4, required: true, placeholder: "Architecture, features, and outcomes..." },
        { name: "techStack", label: "Tech Stack (comma-separated)", placeholder: "React, Node.js, Express, MongoDB, Tailwind CSS" },
        { name: "tags", label: "Tags (comma-separated)", placeholder: "fullstack, mern, api" },
        { name: "caseStudyUrl", label: "Case Study URL (optional)", placeholder: "https://..." },
        {
          name: "linksJson",
          label: "Links JSON (array of { label, url })",
          type: "textarea",
          rows: 3,
          placeholder: '[{"label":"Live Demo","url":"https://example.com"},{"label":"Source","url":"https://github.com/..."}]',
          hint: "Optional JSON array of HTTP/HTTPS links.",
        },
        { name: "isVisible", label: "Visible on Public Portfolio", type: "checkbox" },
        { name: "isPinned", label: "Pin to Top", type: "checkbox" },
      ]}
      columns={[
        {
          key: "project",
          label: "Project",
          render: (item) => {
            const thumb = item.attachments?.find((a) => a.resourceType === "image")?.url;
            return (
              <div className="flex items-center gap-3">
                {thumb ? (
                  <img src={thumb} alt={item.title} className="h-10 w-14 shrink-0 rounded-lg border border-white/10 object-cover" />
                ) : (
                  <span className="flex h-10 w-14 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-cyan-300">
                    <FolderKanban className="h-4 w-4" strokeWidth={1.6} />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#f8fafc]">{item.title}</p>
                  <p className="truncate text-xs text-[#94a3b8]">/{item.slug}</p>
                </div>
              </div>
            );
          },
        },
        {
          key: "stack",
          label: "Stack",
          render: (item) => (
            <span className="text-xs text-[#cbd5e1]">
              {(item.techStack || []).slice(0, 3).join(", ") || "—"}
              {(item.techStack || []).length > 3 ? ` +${item.techStack.length - 3}` : ""}
            </span>
          ),
        },
        {
          key: "media",
          label: "Media",
          render: (item) => (
            <span className="text-xs text-[#94a3b8]">
              {item.attachments?.length || 0} file{(item.attachments?.length || 0) === 1 ? "" : "s"}
              {item.demoVideo?.url ? " · Video" : ""}
            </span>
          ),
        },
      ]}
      getInitialValues={() => ({
        title: "",
        slug: "",
        description: "",
        techStack: "",
        tags: "",
        caseStudyUrl: "",
        linksJson: "[]",
        isVisible: false,
        isPinned: false,
      })}
      itemToValues={(item) => ({
        title: item.title || "",
        slug: item.slug || "",
        description: item.description || "",
        techStack: (item.techStack || []).join(", "),
        tags: (item.tags || []).join(", "),
        caseStudyUrl: item.caseStudyUrl || "",
        linksJson: JSON.stringify(item.links || [], null, 2),
        isVisible: Boolean(item.isVisible),
        isPinned: Boolean(item.isPinned),
      })}
      buildPayload={({ values, newFiles, removedIds, uploadedDemoVideo, removeDemoVideo }) => {
        const fd = new FormData();
        fd.append("title", values.title);
        if (values.slug.trim()) fd.append("slug", values.slug.trim());
        fd.append("description", values.description);
        fd.append("techStack", values.techStack);
        fd.append("tags", values.tags);
        fd.append("caseStudyUrl", values.caseStudyUrl || "");
        if (values.linksJson.trim()) fd.append("links", values.linksJson.trim());
        fd.append("isVisible", String(Boolean(values.isVisible)));
        fd.append("isPinned", String(Boolean(values.isPinned)));
        if (removedIds.length > 0) fd.append("removeAttachmentIds", JSON.stringify(removedIds));
        if (uploadedDemoVideo) fd.append("demoVideo", JSON.stringify(uploadedDemoVideo));
        if (removeDemoVideo) fd.append("removeDemoVideo", "true");
        for (const file of newFiles) fd.append("attachments", file);
        return fd;
      }}
      getPreviewContent={(item) => ({
        title: item.title,
        subtitle: `Slug: /projects/${item.slug}`,
        body: item.description,
        attachments: item.attachments || [],
        demoVideo: item.demoVideo || null,
      })}
    />
  );
}

export default ProjectsAdminPage;
