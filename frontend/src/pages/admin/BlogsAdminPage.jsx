import { BookOpen } from "lucide-react";
import { adminApi } from "../../services/api.js";
import CrudManager from "../../Components/admin/CrudManager.jsx";

export function BlogsAdminPage() {
  return (
    <CrudManager
      title="Blog"
      subtitle="Write and publish technical articles with unique slugs, tags, and optional attachments."
      entityLabel="Blog Post"
      deleteType="blog"
      icon={BookOpen}
      listFn={adminApi.listBlogs}
      createFn={adminApi.createBlog}
      updateFn={adminApi.updateBlog}
      attachmentMode="multiple"
      attachmentRequired={false}
      fields={[
        { name: "title", label: "Title", required: true, placeholder: "Deploying Express 5 on Vercel" },
        { name: "slug", label: "Slug (auto-generated from title)", placeholder: "deploying-express-5-on-vercel", disabled: true },
        { name: "excerpt", label: "Excerpt", type: "textarea", rows: 2, required: true, placeholder: "Brief summary for cards and SEO..." },
        { name: "content", label: "Content", type: "textarea", rows: 7, required: true, placeholder: "Write the full article..." },
        { name: "tags", label: "Tags (comma-separated)", placeholder: "express, vercel, backend" },
        { name: "isVisible", label: "Visible on Public Portfolio", type: "checkbox" },
      ]}
      columns={[
        {
          key: "title",
          label: "Article",
          render: (item) => (
            <div className="min-w-0">
              <p className="truncate font-semibold text-[#f8fafc]">{item.title}</p>
              <p className="truncate text-xs text-[#94a3b8]">/blog/{item.slug}</p>
            </div>
          ),
        },
        {
          key: "tags",
          label: "Tags",
          render: (item) => (
            <span className="text-xs text-cyan-300/80">
              {(item.tags || []).slice(0, 3).map((t) => `#${t}`).join(" ") || "—"}
            </span>
          ),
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
        slug: "",
        excerpt: "",
        content: "",
        tags: "",
        isVisible: false,
      })}
      itemToValues={(item) => ({
        title: item.title || "",
        slug: item.slug || "",
        excerpt: item.excerpt || "",
        content: item.content || "",
        tags: (item.tags || []).join(", "),
        isVisible: Boolean(item.isVisible),
      })}
      buildPayload={({ values, newFiles, removedIds }) => {
        const fd = new FormData();
        fd.append("title", values.title);
        if (values.slug.trim()) fd.append("slug", values.slug.trim());
        fd.append("excerpt", values.excerpt);
        fd.append("content", values.content);
        fd.append("tags", values.tags || "");
        fd.append("isVisible", String(Boolean(values.isVisible)));
        if (removedIds.length > 0) fd.append("removeAttachmentIds", JSON.stringify(removedIds));
        for (const file of newFiles) fd.append("attachments", file);
        return fd;
      }}
      getPreviewContent={(item) => ({
        title: item.title,
        subtitle: `/blog/${item.slug}`,
        body: `${item.excerpt}\n\n${item.content}`,
        attachments: item.attachments || [],
      })}
    />
  );
}

export default BlogsAdminPage;
