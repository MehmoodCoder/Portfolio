import Project from "../models/Project.js";
import Certificate from "../models/Certificate.js";
import Experience from "../models/Experience.js";
import Blog from "../models/Blog.js";
import Resume from "../models/Resume.js";

export const ENTITY_MAP = {
  project: {
    Model: Project,
    labelField: "title",
    entityType: "Project",
    getAssets: (doc) => [
      ...(Array.isArray(doc.attachments) ? doc.attachments : []),
      ...(doc.demoVideo ? [doc.demoVideo] : []),
    ],
  },
  certificate: {
    Model: Certificate,
    labelField: "title",
    entityType: "Certificate",
    getAssets: (doc) => (Array.isArray(doc.attachments) ? doc.attachments : []),
  },
  experience: {
    Model: Experience,
    labelField: "roleTitle",
    entityType: "Experience",
    getAssets: (doc) => (Array.isArray(doc.attachments) ? doc.attachments : []),
  },
  blog: {
    Model: Blog,
    labelField: "title",
    entityType: "Blog",
    getAssets: (doc) => (Array.isArray(doc.attachments) ? doc.attachments : []),
  },
  resume: {
    Model: Resume,
    labelField: "title",
    entityType: "Resume",
    getAssets: (doc) => (doc.file ? [doc.file] : []),
  },
};

export default ENTITY_MAP;
