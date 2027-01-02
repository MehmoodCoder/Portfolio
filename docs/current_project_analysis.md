# MH Portfolio — Current Project Analysis

**Reviewed:** 2026-12-29
**Scope:** Current repository source and deployment configuration for `frontend/` and `backend/`. This is an as-built inventory, not a feature plan. Local `.env` values were not inspected or copied into this document.

## 1. Executive summary

The repository contains two applications with different completion levels:

- **Backend:** Express 5 + Mongoose API with MongoDB Atlas, Clerk authentication and role checks, Cloudinary uploads, SMTP contact delivery, content-management endpoints, owner approvals, and activity logging.
- **Frontend:** React 19 + Vite SPA with four static public pages (Home, About, Projects, Contact), a component-level responsive navbar/footer, Tailwind utilities, and a legacy Font Awesome stylesheet. Its current source does **not** call the backend, use Clerk, or include an Axios client.

The frontend Projects page still renders three hardcoded sample/clone cards with placeholder `#` links. Contact opens a `mailto:` draft. The current UI has no login/admin routes, certificates/blog pages, PWA manifest, SEO metadata, or backend-driven content screens. Several packages and earlier planning documents describe capabilities that are not present in the current frontend source.

## 2. Repository map

```text
/
├── README.md
├── docs/
│   ├── current_project_analysis.md
│   ├── frontend_build_prompt_updated.md
│   ├── frontend_execution_plan_renewed.md
│   └── mh_portfolio_master_specification_final.md
├── frontend/
│   ├── public/                 # favicon.ico, logo.png, logo.svg
│   ├── src/
│   │   ├── Components/
│   │   │   ├── CSS/NavBar.css
│   │   │   ├── Effect/TypingEffect.jsx
│   │   │   ├── Footer/Footer.jsx
│   │   │   ├── NavBar/{MenuItems,NavBar}.jsx
│   │   │   └── Projects/ProjectsCard.jsx
│   │   ├── Routes/{Home,About,Projects,Contact}.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json / package-lock.json
│   ├── vite.config.js
│   └── vercel.json
└── backend/
    ├── config/db.js
    ├── controllers/{public,admin,owner}Controller.js
    ├── middleware/
    ├── models/
    ├── routes/{public,admin,owner}Routes.js
    ├── scripts/seedOwner.js
    ├── services/{cloudinary,mailer}.js
    ├── utils/
    ├── validators/validate.js
    ├── server.js
    ├── package.json / package-lock.json
    └── vercel.json
```

The frontend uses capitalized `Components/`. No frontend `services/`, `layouts/`, or `pages/` directories are present in the current source tree. No root-level `src/` directory is present.

## 3. Frontend — current behavior

### Bootstrap and routes

`frontend/src/main.jsx` mounts `StrictMode`, `BrowserRouter`, and `App`. It does not initialize Clerk. `App.jsx` defines four routes:

| Route | Current implementation |
| --- | --- |
| `/` | Static Home page |
| `/about` | Static About page |
| `/projects` | Static hardcoded project cards |
| `/contact` | Static contact form that opens a mailto URL |

There is no catch-all route or app-level shared layout. Each current page renders its own Navbar and Footer. `App.jsx` imports `NavBar` and React `Component` without using them; Oxlint reports both as warnings.

### UI files and behavior

- **`Routes/Home.jsx`:** Static hero, availability label, responsive/fast/styling highlights, hand-authored stack chips, and CTAs. It renders a third-party DiceBear avatar and the `TypingEffect` component. It includes a navbar/footer directly.
- **`Routes/About.jsx`:** Generic frontend/UI-UX/performance cards, language/technology chips, and another DiceBear avatar. It includes a navbar/footer directly; it does not include the planned MERN/QA biography or milestone timeline.
- **`Routes/Projects.jsx`:** Hardcoded “Blogging Platform,” “YouTube Clone,” and “Netflix Style UI” samples with remote Unsplash images. It does not call the backend or show real project documents.
- **`Components/Projects/ProjectsCard.jsx`:** Displays those supplied props, a remote DiceBear avatar, and Demo/Code anchors set to `#`.
- **`Routes/Contact.jsx`:** Controlled name/email/subject/message form. Submit constructs a `mailto:mehmood.mh56@gmail.com` URL and changes local status text; it does not POST to `/api/contact`.
- **`Components/NavBar/`:** Class-based responsive nav with links to About, Projects, and Contact. Home is represented by the brand link. It uses Font Awesome class names and imports `Components/CSS/NavBar.css`.
- **`Components/Footer/Footer.jsx`:** Social-link buttons for Instagram, Facebook, Discord, X, LinkedIn, and GitHub. It is included separately by each page.
- **`Components/Effect/TypingEffect.jsx`:** Cycles through “Mehmood Hassan,” “a Web Developer,” and “a Python Developer” using a timer and a CSS pseudo-element cursor.
- **`App.css`:** Global background, typography, and selection styles. `index.css` only imports Tailwind CSS.

The frontend references external Font Awesome CSS in `index.html`; its integrity attribute is the literal placeholder `sha512-...`. It also loads DiceBear/Unsplash remote images in the public pages.

### Frontend dependencies, configuration, and static assets

Current declared dependencies include React 19, React Router DOM 7, Vite 8, Tailwind CSS 4 and its Vite plugin, Axios, Framer Motion, GSAP, Lucide React, Recharts, and `@clerk/react`. Current frontend source does not import Axios, Clerk, Framer Motion, GSAP, Recharts, or Lucide; icons are Font Awesome CSS classes or inline SVG.

The app has `dev`, `build`, `lint`, and `preview` scripts. `vite.config.js` enables React and Tailwind v4. `frontend/vercel.json` rewrites paths to `index.html`.

The only current `public/` assets are `favicon.ico`, `logo.png`, and `logo.svg`. The active Navbar draws a generic code badge and does not render these logo assets. There is no current manifest, sitemap, robots file, separate PWA icon pair, or frontend environment example file. The source does not reference `VITE_*` variables.

## 4. Backend — current architecture

### Startup and middleware

`backend/server.js` is the current backend entrypoint. It loads dotenv, registers the Mongoose models, configures proxy trust, Helmet, credentialed CORS, body parsers, request sanitization, and a global rate limiter. It mounts health handling, then lazy database connection middleware for `/api`, public routes under `/api`, and Clerk middleware plus admin routes under `/api/admin`. Centralized not-found and error handlers are last.

Direct local execution connects to MongoDB and listens on `PORT` (default 5000). `backend/vercel.json` routes all requests to `server.js`. The database connection explicitly selects the MongoDB database name `portfolio`.

### Auth, RBAC, and security controls

- Clerk session/JWT state is read by `requireAdmin`.
- Each protected request resolves the Clerk user ID against the MongoDB `Users` collection, requires `isActive`, accepts only `owner` or `admin`, and attaches a limited user object to the request.
- `requireOwner` gates settings, approval queue actions, and admin user management.
- User management forbids editing/deleting owner records and disallows creating/promoting users to owner.
- The request sanitizer recursively strips null bytes, Mongo operator/dotted keys, and prototype-pollution keys from query, body, and params.
- Helmet, a configured CORS allowlist, and a global rate limit of 300 requests per 15 minutes are enabled. Contact submissions have a separate limit of 5 per 15 minutes.
- Uploads use Multer memory storage and MIME/size validation. Cloudinary operations are kept under the `mh-portfolio/` namespace; deletion refuses public IDs outside that prefix.
- The centralized error handler formats errors in the common response envelope and masks internal messages for production 5xx responses.
- Activity log writes include actor ID/name/role and action details. The logger catches its own persistence errors and logs them rather than failing the main request.

### API response and pagination conventions

Success response:

```json
{ "success": true, "data": "...", "meta": null, "error": null }
```

Error response uses `success: false`, `data: null`, `meta: null`, and an `error` object. List endpoints parse `page` (minimum 1) and `limit` (default 10, clamped to 1–50). Paginated response metadata is `{ page, limit, total, totalPages }`.

### HTTP routes

#### Public routes

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Service uptime and Mongo connection state |
| `GET` | `/api/portfolio/home` | Site limits and visible/active content summary |
| `GET` | `/api/portfolio/about` | Paginated visible/active experience entries |
| `GET` | `/api/portfolio/projects` | Paginated visible/active projects, pinned first |
| `GET` | `/api/portfolio/projects/:slug` | One public project by slug |
| `GET` | `/api/portfolio/certificates` | Paginated visible/active certificates |
| `GET` | `/api/portfolio/certificates/:id` | One public certificate by Mongo ID |
| `GET` | `/api/portfolio/experience/:id` | One public experience entry by Mongo ID |
| `GET` | `/api/portfolio/blogs` | Paginated visible/active blogs |
| `GET` | `/api/portfolio/blogs/:slug` | One public blog by slug |
| `GET` | `/api/resume` | Latest visible/active resume |
| `POST` | `/api/contact` | Validates and emails a contact form submission |

The mounted public routes do not include `/api/resume/lead` or a cron route.

#### Authenticated admin and owner routes

Every route below requires a valid Clerk session and an active `Users` record.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/admin/overview` | Content counts, limits, and paginated recent activity |
| `GET` | `/api/admin/upload-signature` | Signed Cloudinary upload parameters |
| `GET`, `POST` | `/api/admin/projects` | List/create projects |
| `PATCH` | `/api/admin/projects/:id` | Update a project |
| `GET`, `POST` | `/api/admin/certificates` | List/create certificates |
| `PATCH` | `/api/admin/certificates/:id` | Update a certificate |
| `GET`, `POST` | `/api/admin/experience` | List/create experience records |
| `PATCH` | `/api/admin/experience/:id` | Update an experience record |
| `GET`, `POST` | `/api/admin/blogs` | List/create blog posts |
| `PATCH` | `/api/admin/blogs/:id` | Update a blog post |
| `GET`, `POST` | `/api/admin/resumes` | List/create resumes |
| `PATCH` | `/api/admin/resumes/:id` | Update resume metadata or PDF |
| `DELETE` | `/api/admin/:type/:id` | Admin requests deletion; owner can permanently delete |

Mutations use MongoDB `_id`.

#### Owner-only routes

| Method | Path | Purpose |
| --- | --- | --- |
| `GET`, `PATCH` | `/api/admin/setting` | Read/update public display limits |
| `GET` | `/api/admin/approvals` | Paginated deletion approval requests |
| `POST` | `/api/admin/approvals/:id/approve` | Permanently delete approved content and clean media |
| `POST` | `/api/admin/approvals/:id/reject` | Restore content to active |
| `GET`, `POST` | `/api/admin/users` | List/create admin accounts |
| `PATCH`, `DELETE` | `/api/admin/users/:id` | Edit availability/name or delete an admin account |

### Data models

Schemas use timestamps unless noted. Attachments share `url`, `publicId`, `resourceType`, `mimeType`, `fileName`, and `fileSize`.

| Model / collection | Stored data and notable constraints |
| --- | --- |
| `User` / `Users` | Clerk ID, name, unique lowercase email, `owner`/`admin` role, `isActive`, required `image_url`, creator reference |
| `Project` / `projects` | Title, unique indexed slug, description, nullable `caseStudyUrl`, tags, tech stack, HTTP(S) links, at least one attachment, optional demo video, visibility/pinned flags, deletion state, creator/requester refs |
| `Certificate` / `certificates` | Title, issuer, issue date, optional validated credential URL, tags, at least one attachment, visibility/deletion state |
| `Experience` / `experiences` | Role title, organization, duration, summary, optional attachments, visibility/deletion state |
| `Blog` / `blogs` | Title, unique indexed slug, excerpt, content, tags, optional attachments, visibility/deletion state |
| `Resume` / `resumes` | Title, preview description, required PDF attachment (max 5 MB), visibility, uploader ref, deletion state |
| `SiteConfig` / `siteConfigs` | Unique default key and projects/certificates/experience/blog display limits (1–50) |
| `ApprovalRequest` / `approvalRequests` | Delete target, requester, pending/approved/rejected status, reviewer and review time |
| `ActivityLog` / `activityLogs` | Actor ID/name/role, action type, entity type, summary |

Project `caseStudyUrl` is nullable and validated as HTTP(S) by admin handlers. Public project projections retain the field while excluding internal creator/requester data.

### Content, media, and integrations

- Admin handlers validate input and perform CRUD for projects, certificates, experience, blogs, and resumes.
- Content files are uploaded to Cloudinary under `mh-portfolio/`. Image limits are 5 MB; documents 10 MB; demo videos 25 MB; resume PDFs 5 MB. Project demo video can use signed direct-upload parameters.
- An admin delete marks content `pending_delete`, hiding it from public filters, and records an approval request. Owners can approve (permanent delete + media cleanup), reject (restore), or directly delete.
- Owner admin provisioning coordinates Clerk and MongoDB user records, locks role to `admin`, and attempts compensating Clerk deletion if database creation fails.
- Public contact handling validates name/email/subject/message and delivers through Nodemailer SMTP.

## 5. Environment and deployment notes

Environment files in the working tree are intentionally excluded from this review. Variable names documented by backend source/docs include `NODE_ENV`, `PORT`, `MONGODB_URI`, `CLERK_SECRET_KEY`, `CLERK_PUBLISHABLE_KEY`, Cloudinary credentials, SMTP settings, `BACKEND_URL`, and `FRONTEND_URL`. The owner bootstrap script also optionally reads `OWNER_IMAGE_URL`.

There is no active frontend environment-variable usage. No frontend or backend `.env.example` was present in the current tree when inventoried.

- Frontend Vercel config provides SPA rewrites to `index.html`.
- Backend Vercel config routes requests to `server.js`.
- The existing backend README and project specifications mention architecture and intended contracts, but should not be treated as proof that frontend features are wired.

## 6. Documentation status

- Root and frontend READMEs describe an older template (including Vite 4, Font Awesome, placeholder links, and unrelated route text).
- `backend/README.md` documents the API well, but has stale path/route details: it refers to `src/server.js` and `src/scripts/seedOwner.js`, while the current files are at backend root paths; it also describes legacy resume-lead/cron routes not mounted in current routes.
- The three files in `docs/` are master specification/build-plan documents. They describe future or desired behavior, not all current implementation.

## 7. Verification performed

- `frontend`: `npm run build` passed. Output bundle was 258.34 kB minified JavaScript (80.78 kB gzip); no Vite size warning was emitted in this run.
- `frontend`: `npm run lint` exited successfully with three warnings: unused `NavBar` and `Component` imports in `App.jsx`, and missing hook dependencies in `TypingEffect.jsx`.
- `backend`: `node --check` passed for all 32 backend JavaScript files.
- No live production deployment, authenticated Clerk flow, MongoDB data, Cloudinary upload, or SMTP delivery was verified.

## 8. Current gaps and integration opportunities

1. Connect the frontend to the existing backend. No frontend API client or network request exists in current source.
2. Replace static clone/example projects and `#` links with real API-backed project data.
3. Decide whether Contact should call `POST /api/contact` or intentionally remain mailto-only.
4. Add Clerk provider/login UI and role-aware admin/owner screens if those are in scope. Backend auth and management APIs already exist, but frontend has no admin route.
5. Add certificates/blog listings and detail screens; corresponding public APIs already exist.
6. Add PWA/SEO resources and use the existing logo assets if they remain requirements.
7. Remove or resolve the placeholder Font Awesome SRI value; current stylesheet integrity metadata is not a real digest.
8. Reconcile package dependencies with actual usage and update README files so setup instructions match current source paths.

## 9. Scope and exclusions

This review describes the current checked-out source and configuration. It is not a penetration test, production operations review, factual biography check, or inspection of live third-party services. No local `.env` values were included. The only repository file changed for this task is this analysis document.
