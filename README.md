# Bihari Ji Traders — Multi-brand Product Showcase

A responsive, fast-loading English-language public product showcase for **Bihari Ji Traders** (`69/228, Danakhori, Bhusatoli, Kanpur Nagar, Uttar Pradesh, India` • Hours: `12 PM – 10 PM` • Domain: `https://biharijitraders.com`).

Showcases product information from **Hawkins**, **Futura**, **Miss Mary**, **Quik**, and **Mr. Cook**, plus universal spares across seven categories. The development branch contains 91 normalized Mr. Cook product families from 95 official storefront listings. 88 have exact, source-linked primary images; three remain drafts because an exact image was not present in the official source. Storefront selling prices are excluded and no MRP is inferred.

Built strictly as a public product showcase — **no customer login or registration, no inventory/availability system, no shopping cart, no checkout, and no fake discounts or crossed-out pricing**. Owner-managed brand records drive brand cards, brand routes, product-entry options, and public brand filters.

---

## Current Production Architecture (Netlify; unchanged during 2.0 work)

- **Framework:** Next.js 16 (App Router, TypeScript, Server Components + ISR edge caching) + Tailwind CSS v4
- **Hosting Platform:** Existing Netlify deployment using `@netlify/plugin-nextjs` and `netlify.toml`; migration is not yet complete and the current site remains the production rollback target.
- **Database & ORM:** **Netlify Database (Managed Postgres)** via `@netlify/database` + Drizzle ORM (`drizzle-orm/netlify-db`)
  - The original 584-product catalogue seed is preserved. The development branch adds an additive migration for 91 Mr. Cook product families; production remains on its existing 584-product database until the separate migration release is approved.
  - Local development uses `netlify dev` (embedded local Postgres persisted under `.netlify/`, ignored by git)
- **Media Storage & Optimization:**
  - Bundled verified catalogue photography: `public/media/products/**` and `public/media/categories/**` served via Netlify Edge CDN (`Cache-Control: public, max-age=31536000, immutable` in `netlify.toml`)
  - Runtime owner image & logo uploads: **Netlify Blobs** (`@netlify/blobs` store `bihariji-media`) in Netlify deployments, with automatic local `./data/uploads` fallback in local development, processed with `sharp` and served via `/api/uploads/[...path]`
- **Authentication & Security:** Single-owner server-side session cookies (`jose` HMAC-SHA256 backed by `admin_sessions`), `crypto.scrypt` password hashing, strict `OWNER_EMAIL` enforcement (`biharijitraders.hawkins@gmail.com`), optional Google OAuth 2.0 (PKCE), same-origin checks, and granular `audit_logs`
- **Testing:** Vitest (unit tests) + Playwright (desktop, tablet & mobile end-to-end verification)

---

## Local Setup

1. **Install dependencies & link Netlify project**

   ```bash
   npm install
   npx netlify-cli link
   ```

2. **Configure environment variables**

   Copy `.env.example` to `.env.local` for local secrets (never commit `.env.local`):

   ```bash
   cp .env.example .env.local
   ```

   Key variables:
   - `NEXT_PUBLIC_SITE_URL`: Canonical base URL (`http://localhost:8888` locally or `https://biharijitraders.com` in production)
   - `SESSION_SECRET`: Strong random secret (`openssl rand -hex 32`)
   - `OWNER_EMAIL`: Single owner email address (`biharijitraders.hawkins@gmail.com`)
   - `NETLIFY_DB_URL`: Automatically injected by `netlify dev` and Netlify production/preview builds

3. **Apply schema & catalogue migrations to local Netlify Postgres**

   ```bash
   npm run db:migrate
   npx netlify-cli db status
   ```

   The migration set preserves the original 584 products, keeps `LIDSST20` in draft review status, and adds 91 Mr. Cook families on this branch. Three Mr. Cook products without exact source images remain drafts. No storefront selling price is imported as MRP.

4. **Start local dev server with Netlify Database**

   ```bash
   npx netlify-cli dev
   ```

   - Public Storefront: `http://localhost:8888`
   - Owner Administration Console (`/admin`): `http://localhost:8888/admin`

5. **Provision or reset owner credentials**

   Never hardcode credentials in source code, Git history, or docs. Either set `OWNER_INITIAL_PASSWORD` as a secret env var before your first sign-in on `/admin/login` (and remove it afterward), or run the bootstrap script inside `netlify dev`/with `NETLIFY_DB_URL`:

   ```bash
   OWNER_EMAIL="biharijitraders.hawkins@gmail.com" OWNER_INITIAL_PASSWORD="<strong-password>" npm run owner:bootstrap
   ```

---

## Owner Authentication & Password Reset

- **Single-Owner Policy:** Only one `owner` user exists (`admin_users`), enforced on bootstrap and sign-in. Public sign-up and customer accounts do not exist.
- **Google Sign-In:** Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in Netlify environment settings and register `https://biharijitraders.com/api/auth/google/callback` as an Authorized Redirect URI in Google Cloud Console. Only a verified Google email matching `OWNER_EMAIL` is admitted.
- **Password Reset:** Generate a one-time 30-minute reset link via `npx tsx scripts/generate-reset-token.ts` in an authenticated Netlify environment.

---

## Verification & Testing

- **Type-check & Lint:** `npm run typecheck && npm run lint`
- **Unit Tests:** `npm test`
- **Production Build & End-to-End Tests (Playwright):**

  ```bash
  npm run build
  npm run test:e2e
  ```

---

## Deploying to Netlify & Configuring `biharijitraders.com`

### 1. Environment Variables (Netlify Site Settings / CLI)
Set production environment variables in Netlify:
- `NEXT_PUBLIC_SITE_URL=https://biharijitraders.com`
- `SESSION_SECRET` (marked secret; 32+ byte random hex)
- `OWNER_EMAIL=biharijitraders.hawkins@gmail.com`
- Optional initial bootstrap / Google OAuth secrets: `OWNER_INITIAL_PASSWORD` (remove after first login), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`
- `NETLIFY_DB_URL` is automatically provisioned and injected by Netlify Database on deploy (along with auto-applied migrations from `netlify/database/migrations/`).

### 2. Deploy & Project Visibility
- Deploy via `npx netlify-cli deploy --build --prod` (or Git Continuous Deployment once `main` is pushed to GitHub).
- If the site was created on a Credit-based team defaulting new sites to Private (`HTTP 401`), switch **Project visibility** to **Public** after your first successful production deploy at:
  `Site configuration → General → Visitor access → Project visibility`

### 3. Custom Domain (`https://biharijitraders.com`) & SSL
*(Note: Domain registration/renewal with your registrar is separate from Netlify hosting and not free.)*
1. Add `biharijitraders.com` and `www.biharijitraders.com` in **Netlify → Domain management**.
2. Point DNS records at your registrar (`A` record `@ -> 75.2.60.5` and `CNAME www -> <site>.netlify.app`, or delegate nameservers to Netlify DNS).
3. Enable **HTTPS / Let's Encrypt SSL** in Netlify Domain Management once DNS propagates. `netlify.toml` handles 301 canonical redirects from `www.biharijitraders.com` to `https://biharijitraders.com`.

### 4. Google Search Console & Indexing
1. Verify ownership of `https://biharijitraders.com` in **Google Search Console** (DNS TXT record recommended).
2. Submit `https://biharijitraders.com/sitemap.xml` inside Search Console.
3. Verify `https://biharijitraders.com/robots.txt` allows public catalogue pages while disallowing `/admin`, `/api/admin`, and `/saved`.

### 5. Backups & Fix-Forward
- **On-Demand Catalogue JSON Export:** Download a complete JSON snapshot of products, categories, specs, images, manuals, and store settings from `/admin` (**Download JSON Backup** → `/api/admin/backup`).
- **Fix-Forward Releases:** For any bad production change, revert the commit or fix forward and let Netlify build and deploy the updated release cleanly.


---

## Bihari Ji Traders 2.0 development branch

The redesign and migration work is on the separate development branch [feat/bihari-ji-traders-2.0](https://github.com/prathamforgelab/bihari-ji-traders-catalogue/tree/feat/bihari-ji-traders-2.0). The showcase remains non-commerce: no cart, checkout, payments, or customer registration.

The branch adds a responsive product-led homepage, frosted navigation, a mobile bottom bar, theme switching, and an initial Mr. Cook catalogue. The product manifest stores source names, official listing URLs, exact variant options, structured specifications, and optimized primary images without store prices or copied marketing descriptions. Internal source IDs are not shown as manufacturer model codes. The project owner confirms that written permission to use United Metalik product images is held; the permission document is not stored in this repository.

Application-code verification at [`9ac546a`](https://github.com/prathamforgelab/bihari-ji-traders-catalogue/commit/9ac546a01884ead38646389686b79bc7eaa59817), [GitHub Actions run 49375402276](https://github.com/prathamforgelab/bihari-ji-traders-catalogue/actions/runs/49375402276): lint, type checking, 19 unit tests, production and Cloudflare Worker builds, Workers Free dry-run limits, disposable-database migration checks, and Playwright all passed (15 passed; one project skipped). Playwright checks mobile widths from 320 px through 430 px plus tablet and desktop layouts.

Netlify, the live 584 product records, existing migrations, and current media remain in place for rollback. The new migration has not been applied to production. Do not remove Netlify configuration or switch traffic until the source backup, Neon restore comparison, Cloudflare Worker preview, image rights review, and browser checks pass.

See the [Cloudflare and Neon migration runbook](docs/CLOUDFLARE-NEON-DEPLOYMENT.md) for current free-tier constraints and the backup, restore, verification, and cutover gates. The safe backup entry point is:

    bash scripts/backup-catalogue.sh
