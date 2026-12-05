# Bihari Ji Traders — Hawkins Product Discovery Catalogue

A responsive, fast-loading English-language public product discovery catalogue for **Bihari Ji Traders** (`69/228, Danakhori, Bhusatoli, Kanpur Nagar, Uttar Pradesh, India` • Hours: `12 PM – 10 PM` • Domain: `https://biharijitraders.com`).

Covers the official product range from **Hawkins Cookers Limited** across **Hawkins**, **Futura**, **Miss Mary**, **Quik**, and universal spares across seven categories: **Pressure Cookers**, **Cookware**, **Kitchen Electricals**, **Gas Stoves**, **Accessories and Spare Parts**, **Gift Sets and Multi-Packs**, and **Glassware**.

Built strictly as a public product discovery catalogue — **no customer login or registration, no inventory/availability system, no shopping cart, no checkout, and no fake discounts or crossed-out pricing**.

---

## Stack & Production Architecture (Netlify Free)

- **Framework:** Next.js 16 (App Router, TypeScript, Server Components + ISR edge caching) + Tailwind CSS v4
- **Hosting Platform:** **Netlify Free** (`@netlify/plugin-nextjs` via `netlify.toml`) — commercial use supported, global Edge CDN delivery, SSL, custom domain routing, and static asset caching for `public/media/**` (300 monthly free credits; monitor credit usage in Netlify Dashboard to avoid paid overages)
- **Database & ORM:** Drizzle ORM with `@libsql/client`
  - Local development: SQLite file (`file:./data/catalogue.db`)
  - Production serverless persistence: **Turso (`libsql://...`)** (`DATABASE_URL` + `DATABASE_AUTH_TOKEN`)
- **Media Storage & Optimization:**
  - Bundled verified catalogue photography: `public/media/products/**` and `public/media/categories/**` served via Netlify Edge CDN (`Cache-Control: public, max-age=31536000, immutable` in `netlify.toml`)
  - Runtime owner image & logo uploads: **Netlify Blobs** (`@netlify/blobs` store `bjt-media`) in Netlify deployments, with automatic local `./data/uploads` fallback in local development, processed with `sharp` and served via `/api/uploads/[...path]`
- **Authentication & Security:** Single-owner server-side session cookies (`jose` HMAC-SHA256 backed by `admin_sessions`), `crypto.scrypt` password hashing, strict `OWNER_EMAIL` enforcement (`biharijitraders.hawkins@gmail.com`), optional Google OAuth 2.0 (PKCE), same-origin checks, and granular `audit_logs`
- **Testing:** Vitest (unit tests) + Playwright (desktop, tablet & mobile end-to-end verification)

---

## Local Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env.local` and set your own secrets (never commit `.env.local`):

   ```bash
   cp .env.example .env.local
   ```

   Key variables:
   - `NEXT_PUBLIC_SITE_URL`: Canonical base URL (`http://localhost:3000` locally, `https://biharijitraders.com` in production)
   - `DATABASE_URL`: `file:./data/catalogue.db` locally or `libsql://...` in production
   - `DATABASE_AUTH_TOKEN`: Required for remote Turso `libsql://` databases
   - `SESSION_SECRET`: Strong random secret (`openssl rand -hex 32`)
   - `OWNER_EMAIL`: Single owner email address (`biharijitraders.hawkins@gmail.com`)

3. **Push database schema & import the official manifest**

   ```bash
   mkdir -p data
   npm run db:push
   npm run catalog:import
   npm run catalog:verify
   ```

   This reads `data/manifests/hawkins-official-manifest.json` idempotently into LibSQL/SQLite, keeping products without verified official assets (such as `LIDSST20`) in `draft` review status until a verified image asset is supplied.

4. **Provision the single owner account**

   Never hardcode passwords in source code, Git history, or docs. Provision via environment variables or interactive prompt:

   ```bash
   OWNER_EMAIL="biharijitraders.hawkins@gmail.com" OWNER_INITIAL_PASSWORD="<strong-password>" npm run owner:bootstrap
   ```

   Or run `npm run owner:bootstrap` interactively so the password is not saved in shell history.

5. **Start the development server**

   ```bash
   npm run dev
   ```

   - Public Storefront: `http://localhost:3000`
   - Owner Administration Console (`/admin`): `http://localhost:3000/admin`

---

## Owner Authentication & Password Reset

- **Single-Owner Policy:** Only one `owner` user exists (`admin_users`), enforced in bootstrap and sign-in. Public sign-up and customer accounts do not exist.
- **Google Sign-In:** Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in Netlify/environment settings and register `https://biharijitraders.com/api/auth/google/callback` as an Authorized Redirect URI in Google Cloud Console. Only a verified Google email matching `OWNER_EMAIL` is admitted.
- **Password Reset:** Generate a one-time 30-minute reset link from a secure shell:

  ```bash
  npx tsx scripts/generate-reset-token.ts
  ```

---

## Verification & Testing

- **Type-check & Lint:** `npm run typecheck && npm run lint`
- **Unit Tests:** `npm test`
- **Catalogue Integrity Verification:** `npm run catalog:verify`
- **Production Build & End-to-End Tests (Playwright):**

  ```bash
  npm run build
  npm run test:e2e
  ```

---

## Deploying to Netlify Free & Configuring `biharijitraders.com`

### 1. Provision Turso Managed LibSQL Database
Serverless functions on Netlify cannot persist writes to local filesystem SQLite (`file:./data/catalogue.db`). Before deploying:
1. Create a free database on [Turso](https://turso.tech/) and obtain `DATABASE_URL` (`libsql://...`) and `DATABASE_AUTH_TOKEN`.
2. Push schema and import the 584-product Hawkins manifest + owner account against the remote database once from your workstation:
   ```bash
   DATABASE_URL="libsql://..." DATABASE_AUTH_TOKEN="..." npm run db:push
   DATABASE_URL="libsql://..." DATABASE_AUTH_TOKEN="..." npm run catalog:import
   DATABASE_URL="libsql://..." DATABASE_AUTH_TOKEN="..." OWNER_EMAIL="biharijitraders.hawkins@gmail.com" OWNER_INITIAL_PASSWORD="<strong-password>" npm run owner:bootstrap
   ```
   *(Never commit `DATABASE_AUTH_TOKEN` or owner passwords to git.)*

### 2. Deploy on Netlify Free
1. Push this repository to GitHub (excluding `.env*`, `data/*.db*`).
2. Import the repository in **Netlify** (**Add new site → Import an existing project → GitHub**).
3. Build settings are auto-configured via `netlify.toml` (`npm run build`, `@netlify/plugin-nextjs`).
4. Set Production Environment Variables in Netlify Site Settings:
   - `NEXT_PUBLIC_SITE_URL=https://biharijitraders.com`
   - `DATABASE_URL=libsql://...`
   - `DATABASE_AUTH_TOKEN=...`
   - `SESSION_SECRET=<32+ byte random hex>`
   - `OWNER_EMAIL=biharijitraders.hawkins@gmail.com`
   - Optional: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
5. Monitor credit usage in Netlify Billing so usage remains well within the **300 Free monthly credits**.

### 3. Custom Domain (`https://biharijitraders.com`) & SSL
*(Note: Domain registration/renewal with your registrar is separate from Netlify hosting and not free.)*
1. Add `biharijitraders.com` and `www.biharijitraders.com` in **Netlify → Domain management**.
2. Point DNS records at your registrar (`A` record `@ -> 75.2.60.5` / Netlify load balancer IP and `CNAME www -> <site>.netlify.app`, or delegate nameservers to Netlify DNS).
3. Enable **HTTPS / Let's Encrypt SSL** in Netlify Domain Management once DNS propagates. `netlify.toml` handles 301 canonical redirects from `www.biharijitraders.com` to `https://biharijitraders.com`.

### 4. Google Search Console & Indexing
1. Verify ownership of `https://biharijitraders.com` in **Google Search Console** (DNS TXT record recommended).
2. Submit `https://biharijitraders.com/sitemap.xml` inside Search Console.
3. Verify `https://biharijitraders.com/robots.txt` allows public catalogue pages while disallowing `/admin`, `/api/admin`, and `/saved`.

### 5. Backups & Rollback
- **On-Demand Catalogue JSON Export:** Download a complete JSON snapshot of products, categories, specs, images, manuals, and store settings from `/admin` (**Download JSON Backup** → `/api/admin/backup`).
- **Database Snapshot:** Run Turso DB dump/replicas or `sqlite3` backups locally.
- **Rollback:** Instant deploy rollback is available in **Netlify → Deploys** alongside your database snapshot.
