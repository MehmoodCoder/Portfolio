# MH Portfolio — Backend API

Secure Express.js (v5) + Mongoose backend for **MH Portfolio** (Mehmood Hassan), targeting MongoDB Atlas database **`portfolio`**.

## Tech Stack

- **Runtime & Framework:** Node.js (ESM), Express.js v5
- **Database:** MongoDB Atlas via Mongoose (`dbName: "portfolio"`)
- **Authentication & RBAC:** Clerk (`@clerk/express`) + live MongoDB **`Users`** collection verification
- **Media Storage:** Cloudinary (all uploads scoped strictly to folder **`mh-portfolio/`**)
- **Email:** Nodemailer (Gmail SMTP, SSL port `465`) for contact form delivery
- **Security:** `helmet`, strict `cors`, Express 5-safe recursive sanitizer (`sanitizeRequest`), `express-rate-limit`, `multer` memory storage with MIME/size guards

## Quick Start

```bash
cd backend
npm install
cp .env.example .env   # Fill in real values locally; never commit .env
npm run dev            # Development with nodemon
npm start              # Production start (node src/server.js)
```

Verify the server locally:

```bash
curl http://localhost:5000/api/health
```

Optional idempotent owner check (never creates a second owner or promotes an existing user):

```bash
node src/scripts/seedOwner.js
```

## Environment Variables (`backend/.env.example`)

| Variable | Description |
| --- | --- |
| `NODE_ENV` | `development` or `production` |
| `PORT` | Local server port (default `5000`) |
| `MONGODB_URI` | MongoDB Atlas connection string (`portfolio` database) |
| `CLERK_SECRET_KEY` | Clerk backend secret key |
| `CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name (`u3prvk6r`) |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `SMTP_HOST` | SMTP host (`smtp.gmail.com`) |
| `SMTP_PORT` | SMTP port (`465` for SSL) |
| `SMTP_USER` | SMTP account username (also contact form recipient) |
| `SMTP_PASS` | SMTP password / Gmail App Password |
| `SMTP_FROM` | From email address |
| `BACKEND_URL` | Deployed or local backend base URL |
| `FRONTEND_URL` | Allowed frontend origin(s), comma-separated (e.g., `https://mh56-portfolio.vercel.app`) |
| `CRON_SECRET` | Optional bearer secret used only if the legacy `/api/cron/resume-followups` endpoint remains enabled |

## Key Architecture Rules

### Auth, Roles & Pre-Seeded Owner
- Every `/api/admin/*` request runs `clerkMiddleware()` + `requireAdmin`, which verifies the Clerk JWT, loads the user from MongoDB collection **`Users`** (capital `U`, required field **`image_url`**), checks `isActive === true`, and attaches `req.user` (`_id`, `clerkId`, `name`, `email`, `role`, `image_url`).
- Owner-only endpoints apply `requireOwner` and return `403` to non-owners and `401` to unauthenticated callers.
- **Pre-seeded owner account (already exists in Clerk & `portfolio.Users`):**
  - Clerk ID: `user_3NxcNqH6zdbLsb83ea73HGFjTCC`
  - Email: `mehmood.mh56@gmail.com`
  - Role: `"owner"`
- No API endpoint or script may create, seed, or promote another `"owner"`. `/api/admin/users` locks all provisioned accounts to `"admin"` and performs compensating rollback between Clerk and MongoDB on failure.

### Slugs vs MongoDB `_id`
- **Public slug routes:** `GET /api/portfolio/projects/:slug` and `GET /api/portfolio/blogs/:slug`.
- **Public `_id` routes:** `GET /api/portfolio/certificates/:id` and `GET /api/portfolio/experience/:id`.
- **Admin/Owner mutations (`PATCH`, `DELETE`, approvals):** Always use MongoDB **`_id`**.

### Tags & `techStack`
- `Project`: `tags: [String]` + `techStack: [String]` (no strict count limit), `attachments` min `1`, optional `demoVideo`.
- `Blog`: `slug`, `tags: [String]`, optional `attachments`.
- `Certificate`: optional `tags: [String]`, `attachments` min `1`.
- `Experience`: **no `tags` field**, optional `attachments`.

### Cloudinary Storage (`mh-portfolio/`)
- All uploads use `multer` memory storage and stream to Cloudinary under **`mh-portfolio/`** (never written to local/serverless disk).
- Limits: images `5 MB` (`jpeg`, `png`, `webp`), docs/PDFs `10 MB` (`pdf`, `doc`, `docx`), resume PDF `5 MB` (`application/pdf`), optional project demo video `25 MB` (`mp4`, `webm`).
- Use `GET /api/admin/upload-signature` to upload large project demo videos directly to Cloudinary and avoid Vercel serverless body limits.
- Deletions only operate on `publicId` values starting with `mh-portfolio/`.

### Delete & `pending_delete` Approval Workflow
- **`DELETE /api/admin/:type/:id`** (`project`, `certificate`, `experience`, `blog`, `resume`):
  - **Admin:** Sets `status: "pending_delete"`, populates `requestedBy`, creates an `ApprovalRequest`, logs `ActivityLog`, and immediately hides the item from public endpoints.
  - **Owner Approve (`POST /api/admin/approvals/:id/approve`):** Permanently deletes the MongoDB document, cleans up all associated Cloudinary assets, marks request `"approved"`, logs `ActivityLog`.
  - **Owner Reject (`POST /api/admin/approvals/:id/reject`):** Restores `status: "active"`, clears `requestedBy`, marks request `"rejected"`, logs `ActivityLog`.
  - **Owner Direct Delete:** Permanently deletes the document, removes pending approval requests for that item, cleans up Cloudinary assets, and logs `ActivityLog`.

## API Endpoints

Response envelope: `{ "success": true|false, "data": ..., "meta": ..., "error": ... }`

### Public Endpoints
| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Server status, uptime, MongoDB state |
| `GET` | `/api/portfolio/home` | `SiteConfig` limits + visible, active items |
| `GET` | `/api/portfolio/about` | Visible, active Experience entries (limited by `SiteConfig`) |
| `GET` | `/api/portfolio/projects` | Visible, active Projects (sorted `isPinned: -1, createdAt: -1`) |
| `GET` | `/api/portfolio/projects/:slug` | Single visible Project by `slug` |
| `GET` | `/api/portfolio/certificates` | Visible, active Certificates |
| `GET` | `/api/portfolio/certificates/:id` | Single visible Certificate by `_id` |
| `GET` | `/api/portfolio/experience/:id` | Single visible Experience by `_id` |
| `GET` | `/api/portfolio/blogs` | Visible, active Blogs |
| `GET` | `/api/portfolio/blogs/:slug` | Single visible Blog by `slug` |
| `GET` | `/api/resume` | Latest visible active Resume (`title`, preview-only `description`, `file`) |
| `POST` | `/api/contact` | Rate-limited, validated contact email via Nodemailer |

> **Legacy note:** The auto-send / follow-up email feature was removed from `docs/prompt.md` and `docs/plan.md`. Existing working code (`ResumeLead.js`, `POST /api/resume/lead`, `GET /api/cron/resume-followups`, and the `crons` entry in `backend/vercel.json`) has been left intact for now and can be removed in a dedicated cleanup step when requested.

### Authenticated Admin & Owner Endpoints (`_id` for mutations)
| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/admin/overview` | Counts, `SiteConfig` limits, recent `ActivityLog` (pending approvals count for owner only) |
| `GET` | `/api/admin/upload-signature` | Signed Cloudinary upload params (`mh-portfolio/`) |
| `GET\|POST` | `/api/admin/projects` | List / create projects (`attachments` + optional `demoVideo`) |
| `PATCH` | `/api/admin/projects/:id` | Update project by `_id` |
| `GET\|POST` | `/api/admin/certificates` | List / create certificates (`attachments` min 1) |
| `PATCH` | `/api/admin/certificates/:id` | Update certificate by `_id` |
| `GET\|POST` | `/api/admin/experience` | List / create experience (no `tags`) |
| `PATCH` | `/api/admin/experience/:id` | Update experience by `_id` |
| `GET\|POST` | `/api/admin/blogs` | List / create blog posts |
| `PATCH` | `/api/admin/blogs/:id` | Update blog post by `_id` |
| `GET\|POST` | `/api/admin/resumes` | List / upload resume PDFs (`title`, `description`, `file`) |
| `PATCH` | `/api/admin/resumes/:id` | Update resume metadata / replace PDF by `_id` |
| `DELETE` | `/api/admin/:type/:id` | Admin → `pending_delete` approval; Owner → direct delete + Cloudinary cleanup |

### Owner-Only Endpoints (`403` for non-owners)
| Method | Path | Purpose |
| --- | --- | --- |
| `GET\|PATCH` | `/api/admin/setting` | Read / update `SiteConfig` display limits (`1`–`50`) |
| `GET` | `/api/admin/approvals` | List `ApprovalRequest` queue (optional `?status=pending\|approved\|rejected`) |
| `POST` | `/api/admin/approvals/:id/approve` | Permanently delete item + Cloudinary cleanup |
| `POST` | `/api/admin/approvals/:id/reject` | Restore item `status: "active"` |
| `GET\|POST` | `/api/admin/users` | List / create admin users (role locked to `"admin"`, Clerk rollback) |
| `PATCH\|DELETE` | `/api/admin/users/:id` | Update / deactivate / delete admin users (cannot modify/delete owner) |

## Deployment (`backend/vercel.json`)

- Configured runtime: `functions["src/server.js"].runtime = "nodejs20.x"`.
- Exports Express `app` as default and runs `app.listen(PORT)` only when invoked directly (`node src/server.js`).
- Set all environment variables above in the Vercel project settings (no `.env` committed).
- Review the existing `"crons"` entry in `backend/vercel.json` before production deployment if you plan to remove the deprecated follow-up email route.
