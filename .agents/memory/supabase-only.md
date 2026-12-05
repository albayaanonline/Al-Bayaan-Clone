---
name: Supabase-only backend
description: Database and backend provider constraint for Al-Bayaan College.
---

Keep Supabase as Al-Bayaan College's only application database and backend. Do not add a second database or migrate the existing data unless the user changes this requirement.

**Why:** The user said they only need Supabase and do not want multiple databases.

**How to apply:** Keep the Vercel deployment static and preserve Supabase for authentication, application data, storage, and existing Edge Functions.
