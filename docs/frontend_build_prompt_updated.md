# MH Portfolio — Frontend Build Prompt (`frontend-prompt.md`)

You are building the **production-grade frontend** for **MH Portfolio** (Mehmood Hassan) using **React 19, Vite, Tailwind CSS v4, React Router DOM, Framer Motion, Recharts, Axios, Clerk, and `lucide-react`**. Follow **`mh_portfolio_master_specification.md`** strictly.

## 1. Visual Quality: Clean Glass Crystal Prism ("Midnight Prism")

* **Color System:** Deep dark backgrounds (`#050713`, `#080D1D`, `#0B1022`, `#0D1429`) with frosted glass surfaces (`rgba(255,255,255,0.035)`–`0.05`, `1px solid rgba(255,255,255,0.08)`, `backdrop-blur-md`).
* **Accents:** Electric blue (`#3B82F6`), neon cyan (`#22D3EE`), indigo (`#4F46E5`), violet (`#8B5CF6`).
* **Typography:** `Space Grotesk` (headings), `Inter` (body).
* **Icons:** Use **only `lucide-react`** (`strokeWidth={1.6}`) with crisp minimal outline styling.
* **No Personal Photos:** Use sleek custom geometric/prism artwork on public hero/profile sections.

## 2. Collapsible Admin Sidebar (Minimal Thin-Stroke Icons)

* **Desktop:** Collapsible between slim icon rail (`w-[68px]`) and expanded sidebar (`w-[240px]`).
* **Mobile:** **Always closed by default**; toggles open as a frosted glass slide-over drawer.
* **Navigation Rule:** **Both the icon AND the label text** must be clickable links pointing to the exact route.
* **Active Highlight:** Soft rounded glass pill with subtle cyan/blue glow (`bg-blue-500/15 border border-cyan-400/25 text-cyan-300`).
* **Icons (`lucide-react`):** `LayoutDashboard`/`Home`, `FolderKanban` (Projects), `Award` (Certificates), `Briefcase` (Experience), `BookOpen` (Blog), `FileUser` (Resume), `ShieldCheck` (Approvals), `Users` (Users), `Settings` (Settings), `LogOut` (Logout).

## 3. Admin Dashboard Overview (`/admin`)

* **Stat Summary Cards:** Clean glass prism KPI cards (Projects, Certificates, Experience, Blogs, Resumes, Pending Approvals, Active Admins).
* **Charts (Recharts):** Glowing cyan/blue activity line chart + soft indigo/violet area chart for content/system metrics.
* **Data Overview / Activity Logs Table:** Glass table with Actor, Role badge, Action, Status pill (`Success` / `Pending` / `Failed`), Timestamp, and **Pagination**.

## 4. Global Data Tables, Metadata, Toggles & Pagination

* **All Admin CRUD Pages** (`/admin/projects`, `/admin/certificates`, `/admin/experience`, `/admin/blog`, `/admin/resume`, `/admin/users`, `/admin/approvals`) must display records in a **clean frosted glass Data Table**:
  * Leading **metadata** columns (thumbnail/icon, title/name, slug/email/ID, dates).
  * Inline **toggles** (`isVisible`, `isPinned` on projects, and **`isActive` / Is Available toggle** on `/admin/users`).
  * Action buttons (Preview/View, **Update**, Delete/Approve).
* **Global Pagination:** Every data table and multi-item list (public and admin) must include clean glass **Pagination** controls (`Prev`, page numbers, `Next`).

## 5. Unified Create / Update Modal (Frosted Blur Backdrop)

* Clicking the top **`+ Create`** button OR any row's **`Update`** button must open the **exact same reusable modal form** component (pre-filled when updating).
* **Backdrop Rule:** Use a **frosted translucent blur** (`bg-[#050713]/55 backdrop-blur-md`) over the **same current page** — NEVER turn the background solid black.

## 6. Infinite Background, Animations, PWA & SEO

* **Infinite Geometric Background:** Fixed, `pointer-events-none`, lightweight, GPU-composited (`transform`/`opacity` only), low-opacity infinite drifting prism animation respecting `prefers-reduced-motion`.
* **Animations:** Smooth page transitions, scroll reveals, and subtle snappy animations across both public pages and `/admin/*`.
* **PWA Footer `<install>`:** `public/manifest.json` (`id: "/?source=pwa"`, `theme_color: "#05050a"`, `icon-192.png`, `icon-512.png`), styled `<install>` element inside Footer with `"HTMLInstallElement" in window` check + `beforeinstallprompt` fallback.
* **SEO:** Complete meta/OpenGraph/Twitter tags, `public/sitemap.xml`, and `public/robots.txt`.
* **`/about` Story:** Amphersoft → 10th Grade → Dev Weekends Fellowship & DSA → GrowthLift Digital → Mason Edge Projects → **"Keep working."**

## 7. Guardrails

* Use only `VITE_*` env vars on frontend.
* Hide public sign-up inside Clerk `<SignIn />`.
* Never auto-play project demo videos on hover — trigger only via the **Eye icon button**.
* Show dark shimmer skeletons while API calls are loading.