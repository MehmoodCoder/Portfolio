# MH Portfolio - Complete Master Specification & AI Guide (Final Merged)

> **Document Purpose:** Single source of truth (snapshot + AI guide) for building and maintaining the **MH Portfolio** full-stack MERN application (Mehmood Hassan). Keep this file completely accurate and isolated from **HotelHub** and **MoviefyHub** — zero reused brand names, sample data, or cross-project coupling.
> **Current Status:** Backend is 100% complete and deployed at `https://mh56-portfolio-backend.vercel.app`. Frontend prompt and execution plan are ready; implementation focuses on the frontend while preserving full backend contract alignment.

---

## 1. Project Requirements & Stack

### 1.1 Tech Stack & Infrastructure

* **Architecture:** Full MERN Stack (MongoDB Atlas, Express.js v5, React 19, Node.js).
* **Frontend:** React 19, Vite, Tailwind CSS v4, React Router DOM, GSAP / Framer Motion, Recharts, Axios, Clerk.
* **Icons (Strictly Single Library):** Exclusively **`lucide-react`** across all public pages and admin panel views (`strokeWidth={1.6}`).
* **Backend:** Node.js, Express.js (v5), Mongoose (MongoDB Atlas database name: `portfolio`).
* **Hosting:** Frontend and Backend deployed as **separate projects on Vercel**.
* **Media & Document Storage:** **Cloudinary** (Cloud Name: `u3prvk6r`, dedicated folder: **`mh-portfolio/`**) for images, PDFs, documents, optional project demo videos, and resume PDFs.
* **Email Service:** **Nodemailer** (Gmail SMTP, SSL port `465`) for contact form delivery.
* **Authentication:** **Clerk** (Invite-only mode, zero public sign-up, MongoDB `Users` collection sync, and live server-side role verification).
* **Responsiveness:** 100% responsive across mobile, tablet, and desktop viewports with zero horizontal overflow.

### 1.2 Global UI/UX, PWA & SEO Standards

* **Clean Glass Crystal Prism Theme (Global):** Every public section, card, modal, admin table, and dashboard widget must follow the **Midnight Prism** frosted dark-glass crystal aesthetic — no flat harsh black boxes.
* **Global Pagination Rule:** Everywhere multiple records appear (public listings, admin data tables, activity logs, approvals, users), include clean, glass-styled **Pagination** controls (`Prev`, page numbers, `Next`, plus optional page-size indicator). List endpoints accept `?page=1&limit=10` (`limit` clamped `1..50`) and return `meta: { page, limit, total, totalPages }`.
* **Global Data Table & Metadata Rule (Admin Panel):** All admin management pages (`/admin/projects`, `/admin/certificates`, `/admin/experience`, `/admin/blog`, `/admin/resume`, `/admin/users`, `/admin/approvals`) render records in a **clean Data Table** featuring:
  * **Start columns:** Clear **metadata** (thumbnail/icon, title/name, slug/ID/email, created/updated date).
  * **Inline Toggles:** Direct interactive switches (`isVisible`, `isPinned` for projects, and **`isActive` / Is Available** toggle for users on `/admin/users`).
  * **Actions column:** Clean icon buttons for View/Preview, **Update**, and Delete / Approval actions.
* **Unified Create / Update Modal (Blurred Backdrop):** Clicking the top **`+ Create`** button or a row's **`Update`** icon opens the **exact same reusable modal form** over the current page with a **frosted translucent backdrop blur (`backdrop-blur-md bg-[#050713]/55`)** — never turning the page solid black.
* **Empty States, Error Retry, Search/Filter & Export:**
  * Every data table and listing must define an **empty state** (with clear CTA or filter reset), an **error retry state** (with one-click retry action), and **search/tag/status filtering** where applicable.
  * Optional **CSV export** for admin tables/logs (client-side safe escaping) may be included without blocking core CRUD.
* **Skeleton Loading:** Dark shimmer/pulse skeleton placeholders across all data-driven public pages, detail pages, and dashboard views so layouts never jump during loading.
* **Custom Non-Photo Visuals:** Omit real personal photos/avatars on public sections by default in favor of custom non-photo graphics/artwork.
* **SEO & Discoverability:**
  * Complete HTML meta tags (`title`, `description`, `keywords`, `author`, `theme-color`), canonical URLs, OpenGraph (`og:*`), and Twitter Card tags in `index.html`.
  * `public/sitemap.xml` covering all public routes (`/`, `/about`, `/projects`, `/certificates`, `/blog`, `/contact`).
  * `public/robots.txt` allowing public routes while disallowing `/admin/*` and `/login`.
  * Google Search Console verification meta tag placeholder.
* **Progressive Web App (PWA) & Footer `<install>` Button:**
  * Valid **`public/manifest.json`** linked via `<link rel="manifest" href="/manifest.json" />`:
    ```json
    {
      "id": "/?source=pwa",
      "name": "Mehmood Hassan - MH Portfolio",
      "short_name": "MH Portfolio",
      "start_url": "/",
      "display": "standalone",
      "background_color": "#05050a",
      "theme_color": "#05050a",
      "icons": [
        { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
        { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" }
      ]
    }
    ```
  * Styled `<install>` HTML element inside the **Footer** matching the dark glass theme, wrapped with `"HTMLInstallElement" in window` feature detection and `beforeinstallprompt` fallback for unsupported browsers (Firefox, Safari, Samsung Browser).

### 1.3 Roles, Owner Account Rule & Access Control Matrix

* **No Public Sign-Up:** Clerk runs in **Invite-only** mode. Public registration is disabled everywhere. The `/login` page (navigation labeled **"Admin Panel"**) allows only pre-authorized accounts.
* **Owner Account Already Exists (DO NOT Create a New Owner):**
  * A single owner account is **already created in Clerk AND manually seeded in MongoDB Atlas (`portfolio.Users`)**.
  * Owner Clerk ID: `user_3NxcNqH6zdbLsb83ea73HGFjTCC`
  * Owner Email: `mehmood.mh56@gmail.com`
  * Owner Role: `"owner"` (set in Clerk `publicMetadata` and MongoDB `Users`).
  * **No API endpoint, UI form, or script may create, promote, or escalate another user to `"owner"`.**
* **Total Roles:** Exactly **2 internal roles**: **`owner`** and **`admin`**.

| Capability / Route | Public Visitor | Admin (`role: "admin"`) | Owner (`role: "owner"`) |
| --- | --- | --- | --- |
| View public pages & detail pages | Yes | Yes | Yes |
| Preview & download active Resume | Yes | Yes | Yes |
| Submit Contact form (Nodemailer) | Yes | Yes | Yes |
| Login via `/login` (Admin Panel) | No | Yes | Yes |
| View `/admin` (Overview, Graphs, Logs) | No | Yes (Shared widgets) | Yes (Full widgets) |
| CRUD on `Projects`, `Certificates`, `Experience`, `Blogs` | No | Create / Read / Update / Toggle `isVisible` | Full CRUD |
| CRUD on `Resume` (with preview description) | No | Create / Read / Update / Delete request (`pending_delete`) | Full CRUD + Direct Delete |
| Permanently delete items directly | No | **No** (triggers `pending_delete` approval) | **Yes** (with Cloudinary cleanup) |
| Access `/admin/setting` (display limits) | No | **No** (hidden & blocked `403`) | **Yes** |
| Access `/admin/approvals` (Approve / Reject queue) | No | **No** (hidden & blocked `403`) | **Yes** |
| Access `/admin/users` (Admin CRUD + `isActive` toggle) | No | **No** (hidden & blocked `403`) | **Yes** |

### 1.4 Core Functional Modules & Deferred Scope

* **Projects Management:** Full CRUD, `slug` (unique, for public URLs), `tags` (`[String]`), `techStack` (`[String]`, no strict count limit), pinning (`isPinned`), visibility toggle (`isVisible`), named clickable links, multi-media/document attachments (`>= 1`), and optional demo video.
* **Certificates Management:** Full CRUD, optional `tags` (`[String]`), visibility toggle (`isVisible`), issuer/date/credential URL, and multi-image/PDF/document attachments (`>= 1`).
* **Experience Management:** Full CRUD, visibility toggle (`isVisible`), organization/duration/summary, **no `tags`**, and optional multi-image/PDF/document attachments (`0+`).
* **Blogs Management:** Full CRUD, `slug` (unique, for public URLs), `tags` (`[String]`), visibility toggle (`isVisible`), excerpt, content, and optional media/document attachments (`0+`).
* **Resume Management (Full CRUD + Preview Description + Auto Follow-Up Emails):**
  * Full CRUD in `/admin/resume` following Owner/Admin access and delete-approval rules.
  * Each resume entry has a **title and description/summary** shown **only in the preview view** (not embedded inside the downloaded PDF).
  * Bottom-right floating action control lets visitors preview or download the active resume.
  * **Final Decision (Active Resume Rule):** Active resume resolution queries `isVisible: true, status: "active"` sorted by most recent; admin/owner UI should clearly indicate the currently active resume and avoid leaving multiple visible resumes ambiguous.
* **Contact Form:** Validated, rate-limited form that dispatches emails via Nodemailer.
* **Activity Logs & Dashboard Overview:** Formatted audit logs and summary metrics/graphs inside `/admin`.
* **Display Limits (Owner-Only Setting):** Managed exclusively in `/admin/setting` with defaults: Projects `3`, Certificates `7`, Experience `3`, Blogs `6` (min `1`, max `50`).
* **Deferred Future Scope:** Products / mini-games interactive demo page (e.g., Tic-Tac-Toe), side chatbot knowledge-base files (`.md`, `.txt`), contact form messages inbox tab inside the admin dashboard.

---

## 2. Detailed Specifications, Security & Validation Rules

### 2.1 Security Architecture

* **Server-Side Authentication & Authorization:** Every protected backend endpoint verifies the Clerk session/JWT token and queries the MongoDB **`Users`** collection to check `isActive === true` and live `role` (`"owner"` or `"admin"`). Frontend route hiding is UX-only and never trusted for security.
* **Strict Route & API Isolation:** Any Admin calling Owner-only endpoints (`/api/admin/setting`, `/api/admin/approvals`, `/api/admin/users`) receives `403 Forbidden`.
* **Role Safety (Locked Admin Provisioning):** Accounts created via `/api/admin/users` always have their role locked to `"admin"`. No hardcoded admin count cap. No endpoint may create an `"owner"`.
* **Rollback & Cleanup Handling:** During `/api/admin/users` creation, if Clerk user creation succeeds and MongoDB save fails (or vice versa), execute a compensating rollback so no orphan account remains. Deleting/deactivating an admin always writes full actor details (`actorId`, `actorName`, `actorRole`) to `ActivityLog`.
* **CORS & Environment Protection:** Backend CORS allows only configured frontend origins (`FRONTEND_URL`, supporting comma-separated origins, e.g., `https://mh56-portfolio.vercel.app,http://localhost:5173`). All secrets live strictly in `.env` / Vercel Environment Variables.
* **Input Sanitization & Rate Limiting:** Use **custom safe request sanitization** (compatible with Express 5, avoiding `req.query` mutation issues) to prevent injection/XSS, plus rate limiting on `/api/contact` and auth-sensitive endpoints. Document expected rate-limit headers (`RateLimit-*` / `Retry-After`) and client-side duplicate-submission debounce on contact and resume lead forms.
* **Cron Auth:** Scheduled Vercel Cron endpoints (`GET /api/cron/resume-followups`) must verify `CRON_SECRET` / authorization header in production.
* **Audit Accountability:** Every create, update, visibility change, delete request, approval, rejection, deactivation, and user change writes an immutable `ActivityLog` entry.

### 2.2 Response Envelope & Pagination Contract

* Standard envelope: `{ success: boolean, data: T | null, meta: PaginationMeta | CountsMeta | null, error: { message, statusCode } | null }`.
* **Final Decision (List Shape Standardization):** All paginated list endpoints (including `/api/about` / `/api/portfolio/about`) return a direct item array in `data` alongside `meta: { page, limit, total, totalPages }`. `GET /api/admin/overview` returns `{ metrics, limits, recentLogs }` in `data` with `recentLogs` pagination metadata in `meta`.

### 2.3 Slugs vs MongoDB `_id` Rule

* **Public URLs using unique `slug`:** **`Project`** (`/projects/:slug`) and **`Blog`** (`/blog/:slug`).
* **Public URLs using MongoDB `_id`:** **`Certificate`** (`/certificates/:id`) and **`Experience`** (`/experience/:id`).
* **All Admin / Owner API mutations (`PATCH`, `DELETE`, approvals, toggles):** Always use MongoDB **`_id`** so editing a title/slug never breaks references.

### 2.4 Visibility Toggle vs Drafts

* No separate draft/publish state machine.
* Every content item (`Project`, `Certificate`, `Experience`, `Blog`, `Resume`) uses `isVisible: Boolean` defaulting to `false`.
* Items stay hidden from public endpoints until explicitly toggled `true`.

### 2.5 Multi-Attachment System & Cloudinary Storage (`mh-portfolio/`)

* All uploads go to the **Cloudinary** folder **`mh-portfolio/`** (never stored on Vercel serverless filesystem).
* **Attachment Requirements:**
  * **Projects:** At least **1 image/attachment required** + **optional demo video** (1 optional video per project).
  * **Certificates:** At least **1 attachment required** (image, PDF, or supported doc).
  * **Experience:** **Optional** (`0+` images, PDFs, or docs).
  * **Blogs:** **Optional** (`0+` images, PDFs, or docs).
  * **Resume:** **1 PDF file required** per resume entry + title & preview-only description.
* **Project Card Eye-Button Behavior:** No video auto-play on hover. Clicking the **Eye icon button** opens demo/source links; plays the optional demo video in preview if attached, otherwise keeps the card thumbnail.
* **Default Inline Previews:** Detail pages render images directly and PDFs/docs via an embedded preview viewer (with fallback download/open link).

### 2.6 Delete & Permission Approval Workflow

* **Admin Delete:** Sets `status: "pending_delete"`, populates `requestedBy`, creates an `ApprovalRequest`, excludes the item from public views immediately.
* **Owner Approve (`/admin/approvals`):** Permanently removes the MongoDB document, cleans up all Cloudinary assets (`publicId`), marks request `"approved"`, logs `ActivityLog`.
* **Owner Reject (`/admin/approvals`):** Restores `status: "active"`, marks request `"rejected"`, logs `ActivityLog`.
* **Owner Direct Delete:** Immediately removes document + Cloudinary assets and logs `ActivityLog`.

### 2.7 Strict Input & File Validation (QA Guardrails)

* **Text Inputs:** Enforce min/max lengths on frontend and backend.
* **Anti-Junk Checks:** Reject inputs that are single-character, numbers-only, or symbols-only.
* **URL Validation:** Strict HTTP/HTTPS validation for links and credential URLs.
* **File Format & Size Limits:**
  * **Images:** `image/jpeg`, `image/png`, `image/webp` — max `5 MB`
  * **Documents / PDFs:** `application/pdf`, `application/msword`, `application/vnd.openxmlformats-officedocument.wordprocessingml.document` — max `10 MB`
  * **Project Demo Video (optional):** `video/mp4`, `video/webm` — max `25 MB` (direct Cloudinary upload recommended to avoid serverless body limits)
  * **Resume File:** `application/pdf` — max `5 MB`

---

## 3. UI/UX, Branding, Sidebar & Motion ("Midnight Prism")

### 3.1 Theme Identity & Color Tokens

* **Backgrounds:** Main `#050713`, Secondary `#080D1D`, Section `#0B1022`, Card `#0D1429`.
* **Glass Surface:** `rgba(255,255,255,0.035)`–`0.05` with `1px solid rgba(255,255,255,0.08)` and `backdrop-filter: blur(12px)`.
* **Accents:** Electric blue (`#2563EB`, `#3B82F6`), neon cyan (`#22D3EE`), indigo (`#4F46E5`), violet (`#8B5CF6`), purple (`#A855F7`), subtle magenta/pink (`#D946EF`, `#EC4899`).
* **Typography:** `Space Grotesk` (headings), `Inter` (body); text `#F8FAFC` / `#CBD5E1` / `#94A3B8`.
* **Brand Colors:** Keep authentic original colors for tech stack badges and social links.

### 3.2 Sidebar Navigation & Minimal Icon Specification (`lucide-react`)

Inspired by the first and last reference screenshots (slim vertical rail, generous breathing room, crisp thin-stroke `1.6px` monochrome outline icons inside soft rounded-square active pills with subtle electric blue/cyan glow):

* **Desktop:** Collapsible between slim icon rail (`w-[68px]`) and expanded sidebar (`w-[240px]`).
* **Mobile:** **Always closed by default**; opens as a frosted glass slide-over drawer via a clean hamburger trigger.
* **Clickable Links:** **Both the icon AND the text label** are wrapped inside `<NavLink>` pointing to the exact route.
* **Exact Mapping (`lucide-react`, `strokeWidth={1.6}`):**
  1. Brand Header: `<MH/>` prism emblem (clickable → `/`) + collapse toggle (`PanelLeftClose` / `PanelLeftOpen`)
  2. Overview (`/admin`): `LayoutDashboard`
  3. Projects (`/admin/projects`): `FolderKanban`
  4. Certificates (`/admin/certificates`): `Award`
  5. Experience (`/admin/experience`): `Briefcase`
  6. Blogs (`/admin/blog`): `BookOpen`
  7. Resume (`/admin/resume`): `FileUser`
  8. Approvals (`/admin/approvals`, Owner only): `ShieldCheck`
  9. Users (`/admin/users`, Owner only): `Users`
  10. Settings (`/admin/setting`, Owner only): `Settings`
  11. Footer Controls: Clerk `<UserButton />` + `LogOut`

### 3.3 Clerk Login (`/login`) Theme Customization

* Style Clerk `<SignIn />` and `<UserButton />` using the `appearance` prop to match the Midnight Prism dark glass theme (`#0D1429`, subtle glass border, `#3B82F6` / `#22D3EE` actions, zero public sign-up option).

### 3.4 Admin Overview, Navigation, Cards & Motion Rules

* **Favicon & Logo:** `<MH/> Portfolio` dark prism emblem; clicking logo routes to `/`.
* **Public Navbar:** Backdrop blur on scroll, links (`Home`, `About`, `Projects`, `Blog`, `Contact`, `Admin Panel`), responsive mobile drawer.
* **Floating Resume Action:** Subtle bottom-right button across public pages for preview (with description) and download.
* **Admin Panel Layout & Motion (Final Decision):** No public top navbar inside `/admin/*`; dedicated collapsible icon sidebar. Animations are allowed across `/admin` (KPI cards, Recharts glowing cyan/blue activity line chart, indigo/violet area chart, paginated Activity Logs table) and subtle, snappy transitions on `/admin/*` sub-pages while honoring `prefers-reduced-motion`.
* **Infinite Geometric Background:** Fixed, `pointer-events-none`, lightweight, GPU-composited (`transform`/`opacity` only), low-opacity drifting prism motion.
* **`/about` Story (Milestone-Based):** Amphersoft → 10th Grade → Dev Weekends Fellowship & DSA → GrowthLift Digital → Mason Edge Projects → **"Keep working."**

---

## 4. Application Routes & API Endpoints

### 4.1 Public Routes

| Route | Purpose |
| --- | --- |
| `/` | Home with pinned/visible projects, highlights, skills, skeleton loaders, respecting Owner limits. |
| `/about` | Developer bio, skills, milestones, visible Experience entries. |
| `/projects` | Published Projects listing with tech stack, tags, links, and Eye-button preview. |
| `/projects/:slug` | Project detail page by **unique `slug`**, with video & inline attachment previews. |
| `/certificates` | Published Certificates listing respecting Owner limit. |
| `/certificates/:id` | Certificate detail page by **MongoDB `_id`**, with inline previews. |
| `/experience/:id` | Experience detail page by **MongoDB `_id`**, with optional inline previews. |
| `/blog` | Published Blog listing respecting Owner limit. |
| `/blog/:slug` | Blog detail page by **unique `slug`**, with tags & optional inline previews. |
| `/contact` | Validated contact form (Nodemailer) and direct links. |
| `/login` | Midnight Prism-styled Clerk `<SignIn />` (Invite-only, no sign-up). |

### 4.2 Authenticated Admin & Owner Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/admin` | Admin & Owner | Dashboard overview, summary graphs, activity logs, animations. |
| `/admin/projects` | Admin & Owner | Full CRUD, `slug`, `tags`, `techStack`, visibility/pinning, media/video uploads. |
| `/admin/certificates` | Admin & Owner | Full CRUD, optional `tags`, visibility, attachments. |
| `/admin/experience` | Admin & Owner | Full CRUD, visibility, optional attachments. |
| `/admin/blog` | Admin & Owner | Full CRUD, `slug`, `tags`, visibility, optional attachments. |
| `/admin/resume` | Admin & Owner | Full CRUD (PDF + title + preview-only description + `isVisible`). |
| `/admin/setting` | **Owner Only** | Configure display limits (`projects`, `certificates`, `experience`, `blogs`). |
| `/admin/approvals` | **Owner Only** | Review `pending_delete` requests; Approve or Reject. |
| `/admin/users` | **Owner Only** | Admin CRUD via Clerk + MongoDB `Users` (role locked to `"admin"`, `isActive` toggle, rollback cleanup). |

### 4.3 API Endpoints

* **Public:**
  * `GET /api/health` — Server status, uptime, DB state.
  * `GET /api/home` *(spec alias: `/api/portfolio/home`)* — `SiteConfig` limits + visible, active items.
  * `GET /api/about` *(spec alias: `/api/portfolio/about`)* — Visible Experience items (direct array + `meta`).
  * `GET /api/projects` *(spec alias: `/api/portfolio/projects`)* — Visible Projects.
  * `GET /api/projects/:slug` *(spec alias: `/api/portfolio/projects/:slug`)* — Single visible Project by `slug`.
  * `GET /api/certificates` *(spec alias: `/api/portfolio/certificates`)* — Visible Certificates.
  * `GET /api/certificates/:id` *(spec alias: `/api/portfolio/certificates/:id`)* — Single visible Certificate by `_id`.
  * `GET /api/experience/:id` *(spec alias: `/api/portfolio/experience/:id`)* — Single visible Experience by `_id`.
  * `GET /api/blogs` *(spec alias: `/api/portfolio/blogs`)* — Visible Blogs.
  * `GET /api/blogs/:slug` *(spec alias: `/api/portfolio/blogs/:slug`)* — Single visible Blog by `slug`.
  * `GET /api/resume` — Active visible Resume metadata (title, preview-only description, PDF URL).
  * `POST /api/resume/lead` — Logs visitor email for preview/download auto-follow-up sequence (`ResumeLead`).
  * `POST /api/contact` — Rate-limited, validated contact form submission (Nodemailer).
  * `GET /api/cron/resume-followups` — Scheduled Vercel Cron endpoint sending up to 2 follow-up emails (5-day interval).
* **Authenticated Admin & Owner (`_id` for mutations):**
  * `GET /api/admin/overview`
  * `GET /api/admin/upload-signature` — Signed Cloudinary upload params (e.g., `projects/videos`).
  * `GET|POST /api/admin/projects`, `PATCH /api/admin/projects/:id`
  * `GET|POST /api/admin/certificates`, `PATCH /api/admin/certificates/:id`
  * `GET|POST /api/admin/experience`, `PATCH /api/admin/experience/:id`
  * `GET|POST /api/admin/blogs`, `PATCH /api/admin/blogs/:id`
  * `GET|POST /api/admin/resumes`, `PATCH /api/admin/resumes/:id`
  * `DELETE /api/admin/:type/:id` (`project`, `certificate`, `experience`, `blog`, `resume` — Admin → `pending_delete`; Owner → direct delete + Cloudinary cleanup)
* **Owner-Only (`403` for non-owners):**
  * `GET|PATCH /api/admin/setting`
  * `GET /api/admin/approvals`, `POST /api/admin/approvals/:id/approve`, `POST /api/admin/approvals/:id/reject`
  * `GET|POST /api/admin/users`, `PATCH|DELETE /api/admin/users/:id` (role locked to `"admin"`; **cannot create `"owner"`**)

---

## 5. MongoDB Schemas (`portfolio` Database)

### 5.1 Shared Embedded Sub-Schema: `Attachment`

```js
const attachmentSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: { type: String, required: true },
  resourceType: { type: String, enum: ["image", "raw", "video"], required: true },
  mimeType: { type: String, required: true },
  fileName: { type: String, required: true },
  fileSize: { type: Number, required: true }
}, { _id: true });
```

### 5.2 Core Collections & Exact Naming

1. **`User` — Explicit Collection Name: `Users`** (`mongoose.model("User", userSchema, "Users")`)
   * `clerkId` (String, unique, indexed), `name` (String, required), `email` (String, unique, required), `role` (`"owner"` | `"admin"`, default `"admin"`), `isActive` (Boolean, default `true`), `image_url` (String, required), `createdBy` (ObjectId ref `User`, nullable), `timestamps: true`.
   * **Pre-Seeded Owner Record:** `clerkId: "user_3NxcNqH6zdbLsb83ea73HGFjTCC"`, `email: "mehmood.mh56@gmail.com"`, `role: "owner"`, `isActive: true`.
2. **`SiteConfig` (`siteConfigs`)**
   * `key` (String, default `"default"`, unique), `limits`: `{ projects: 3, certificates: 7, experience: 3, blogs: 6 }` (min `1`, max `50`), `updatedBy` (ObjectId ref `User`, nullable), `timestamps: true`.
3. **`Project` (`projects`)**
   * `title`, `description`, `slug` (unique, indexed), `tags` (`[String]`), `techStack` (`[String]`), `links` (`[{ label, url }]`), `attachments` (`[attachmentSchema]`, min `1`), `demoVideo` (`attachmentSchema`, optional/nullable), `isVisible` (Boolean, default `false`), `isPinned` (Boolean, default `false`), `status` (`"active"` | `"pending_delete"`), `requestedBy`, `createdBy`, `timestamps: true`.
4. **`Certificate` (`certificates`)**
   * `title`, `issuer`, `issueDate`, `credentialUrl`, `tags` (`[String]`), `attachments` (`[attachmentSchema]`, min `1`), `isVisible` (Boolean, default `false`), `status` (`"active"` | `"pending_delete"`), `requestedBy`, `createdBy`, `timestamps: true`.
5. **`Experience` (`experiences`)**
   * `roleTitle`, `organization`, `duration`, `summary` *(no `tags` field)*, `attachments` (`[attachmentSchema]`, optional), `isVisible` (Boolean, default `false`), `status` (`"active"` | `"pending_delete"`), `requestedBy`, `createdBy`, `timestamps: true`.
6. **`Blog` (`blogs`)**
   * `title`, `slug` (unique, indexed), `excerpt`, `content`, `tags` (`[String]`), `attachments` (`[attachmentSchema]`, optional), `isVisible` (Boolean, default `false`), `status` (`"active"` | `"pending_delete"`), `requestedBy`, `createdBy`, `timestamps: true`.
7. **`Resume` (`resumes`)**
   * `title`, `description` (preview-only, not inside PDF), `file` (`attachmentSchema`, PDF only, max `5 MB`), `isVisible` (Boolean, default `false`), `status` (`"active"` | `"pending_delete"`), `requestedBy`, `uploadedBy`, `timestamps: true`.
8. **`ResumeLead` (`resumeLeads`)**
   * `email`, `action` (`"preview"` | `"download"`), `emailsSent` (default `0`, max `2`), `nextSendAt`, `status` (`"active"` | `"completed"` | `"unsubscribed"`), `timestamps: true`.
9. **`ApprovalRequest` (`approvalRequests`)**
   * `targetType` (`"project"` | `"certificate"` | `"experience"` | `"blog"` | `"resume"`), `targetId`, `targetTitle`, `action` (`"delete"`), `status` (`"pending"` | `"approved"` | `"rejected"`), `requestedBy`, `reviewedBy`, `reviewedAt`, `timestamps: true`.
10. **`ActivityLog` (`activityLogs`)**
    * `actorId`, `actorName`, `actorRole` (`"owner"` | `"admin"`), `actionType`, `entityType`, `summary`, `timestamps: true`.

---

## 6. Environment Variable Reference (Placeholders Only)

### `backend/.env.example`

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb+srv://<db_user>:<db_password>@<cluster>.mongodb.net/portfolio
CLERK_SECRET_KEY=sk_test_replace_me
CLERK_PUBLISHABLE_KEY=pk_test_replace_me
CLOUDINARY_CLOUD_NAME=u3prvk6r
CLOUDINARY_API_KEY=replace_me
CLOUDINARY_API_SECRET=replace_me
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=mehmood.mh56@gmail.com
SMTP_PASS=replace_me
SMTP_FROM=mehmood.mh56@gmail.com
BACKEND_URL=http://localhost:5000
FRONTEND_URL=http://localhost:5173
CRON_SECRET=replace_me
```

### `frontend/.env.example`

```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_replace_me
VITE_BACKEND_URL=https://mh56-portfolio-backend.vercel.app
VITE_SITE_NAME=MH Portfolio