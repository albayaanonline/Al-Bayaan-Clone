# Al-Bayaan College

This project contains the original Al-Bayaan College multi-page website and student learning platform, packaged as a Vite artifact for preview and Vercel deployment.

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

## Vercel hosting

Import this repository into Vercel with the repository root as the project root. The root `vercel.json` builds the static site with pnpm and publishes `artifacts/al-bayaan-college/dist/public`. No server-side database or Vercel API function is required.

## Existing learning backend

Supabase is the only database and application backend. The source `config.js` Supabase URL and publishable key are retained unchanged. No second database, service-role key, or new credentials were added. Authentication, registration, learning content, checkout, payment review, and administrator functions continue to use the original Supabase project and Edge Functions.

Before enabling sign-in or registration on the Vercel domain, confirm that the Supabase Auth Site URL and allowed redirect URLs include that domain. Live sign-in and registration cannot be tested without an authorized student account.

## Local preview and checks

Use the configured `artifacts/al-bayaan-college: web` workflow for preview.

```sh
pnpm --filter @workspace/al-bayaan-college run typecheck
pnpm --filter @workspace/al-bayaan-college run build
```
