# Al-Bayaan College

This project contains the original Al-Bayaan College multi-page website and student learning platform, packaged as a Vite artifact for preview and GitHub Pages deployment.

## Pages

The original page names are preserved:

- `index.html` — home
- `courses.html` and `course-details.html` — course catalogue and details
- `packages.html` and `package-details.html` — packages and details
- `login.html`, `register.html`, and `reset-password.html` — account access
- `dashboard.html` and `learning.html` — student portal
- `checkout.html` — course payment submission
- `admin.html` and `bootstrap.html` — administrator workspace and initial setup

The original shared JavaScript, stylesheet, catalogue, logo, and page assets are in `public/`. The Supabase functions and migrations remain in `supabase/`.

## GitHub Pages

The workflow at `.github/workflows/al-bayaan-college-pages.yml` builds the static site with a relative base path and publishes the Vite output. Push to `main` or run the workflow manually from GitHub Actions. The site is compatible with a repository subpath such as `/al-bayaan-college/`; no root-absolute asset or page paths are required.

## Existing learning backend

The source `config.js` Supabase URL and publishable key are retained unchanged. No service-role key, new credentials, or replacement backend were added. Authentication, registration, learning content, checkout, payment review, and administrator functions continue to use the original Supabase project and Edge Functions.

Before enabling sign-in or registration on a new published domain, confirm that the Supabase Auth Site URL and allowed redirect URLs include that domain. Live sign-in and registration cannot be tested without an authorized student account.

## Local preview and checks

Use the configured `artifacts/al-bayaan-college: web` workflow for preview.

```sh
pnpm --filter @workspace/al-bayaan-college run typecheck
PORT=4173 BASE_PATH=./ pnpm --filter @workspace/al-bayaan-college run build
```
