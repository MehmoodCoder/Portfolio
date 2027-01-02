import { lazy, Suspense } from "react";
import { MotionConfig } from "framer-motion";
import { Routes, Route } from "react-router-dom";
import { useAuthToken } from "./hooks/useAuthToken.js";
import PublicLayout from "./layouts/PublicLayout.jsx";
import AdminLayout from "./layouts/AdminLayout.jsx";
import ServerErrorPage from "./pages/ServerErrorPage.jsx";
import { CardSkeleton } from "./Components/common/Skeleton.jsx";
import "./App.css";

// Public pages
const Home = lazy(() => import("./pages/Home.jsx"));
const About = lazy(() => import("./pages/About.jsx"));
const Projects = lazy(() => import("./pages/Projects.jsx"));
const ProjectDetailPage = lazy(() => import("./pages/ProjectDetailPage.jsx"));
const CertificatesPage = lazy(() => import("./pages/CertificatesPage.jsx"));
const CertificateDetailPage = lazy(() => import("./pages/CertificateDetailPage.jsx"));
const BlogPage = lazy(() => import("./pages/BlogPage.jsx"));
const BlogDetailPage = lazy(() => import("./pages/BlogDetailPage.jsx"));
const ExperienceDetailPage = lazy(() => import("./pages/ExperienceDetailPage.jsx"));
const Contact = lazy(() => import("./pages/Contact.jsx"));
const LoginPage = lazy(() => import("./pages/LoginPage.jsx"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage.jsx"));

// Admin & Owner pages
const AdminOverviewPage = lazy(() => import("./pages/admin/AdminOverviewPage.jsx"));
const ProjectsAdminPage = lazy(() => import("./pages/admin/ProjectsAdminPage.jsx"));
const CertificatesAdminPage = lazy(() => import("./pages/admin/CertificatesAdminPage.jsx"));
const ExperienceAdminPage = lazy(() => import("./pages/admin/ExperienceAdminPage.jsx"));
const BlogsAdminPage = lazy(() => import("./pages/admin/BlogsAdminPage.jsx"));
const ResumesAdminPage = lazy(() => import("./pages/admin/ResumesAdminPage.jsx"));
const ApprovalsAdminPage = lazy(() => import("./pages/admin/ApprovalsAdminPage.jsx"));
const UsersAdminPage = lazy(() => import("./pages/admin/UsersAdminPage.jsx"));
const SettingsAdminPage = lazy(() => import("./pages/admin/SettingsAdminPage.jsx"));

function RouteFallback() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <CardSkeleton count={3} />
    </div>
  );
}

function App() {
  useAuthToken();

  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/projects/:slug" element={<ProjectDetailPage />} />
            <Route path="/certificates" element={<CertificatesPage />} />
            <Route path="/certificates/:id" element={<CertificateDetailPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<BlogDetailPage />} />
            <Route path="/experience/:id" element={<ExperienceDetailPage />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route path="/login/*" element={<LoginPage />} />
          <Route path="/500" element={<ServerErrorPage />} />

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="projects" element={<ProjectsAdminPage />} />
            <Route path="certificates" element={<CertificatesAdminPage />} />
            <Route path="experience" element={<ExperienceAdminPage />} />
            <Route path="blog" element={<BlogsAdminPage />} />
            <Route path="resume" element={<ResumesAdminPage />} />
            <Route path="approvals" element={<ApprovalsAdminPage />} />
            <Route path="users" element={<UsersAdminPage />} />
            <Route path="setting" element={<SettingsAdminPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </MotionConfig>
  );
}

export default App;
