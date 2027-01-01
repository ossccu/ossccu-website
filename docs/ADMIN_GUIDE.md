# OSSCCU Admin Operations Guide

This guide covers all administrative workflows inside the **Admin Console (`/admin`)**. Access is strictly restricted to accounts with `role = 'admin'` in `public.users`.

---

## 1. Access & Role Guards

- Navigate to **`/admin`** (or click **Admin Console** in the navbar dropdown / footer — visible **only** to admins).
- Non-admin and signed-out users are automatically redirected to `/dashboard`.
- Promote an admin safely in Supabase SQL Editor if bootstrapping the first admin:
  ```sql
  UPDATE public.users
  SET role = 'admin'
  WHERE lower(email) = 'your-email@example.com'
  RETURNING id, email, role;
  ```

---

## 2. Admin Console Modules

### Projects Moderation
- Review submitted projects across **All**, **Pending**, **Approved**, and **Rejected** tabs.
- **Approve:** Immediately publishes the project on `/projects` and contributor profiles.
- **Reject with Feedback:** Always include concise, actionable feedback explaining what the contributor should fix (e.g., broken link, missing README, unclear description). The feedback appears directly on the member's `/dashboard`.
- **Add / Edit / Feature / Delete:** Admins can register projects directly, edit metadata, toggle `Featured` (determines which approved projects appear on the home page `/`), or delete entries.

### Events Management
- Full CRUD for **Workshops** and **Bootcamps** only.
- Set status to **Upcoming**, **Ongoing**, or **Past**, along with date, time, venue, registration URL, and optional banner image.

### Committee Management
- Manage both sections displayed live on **`/about`**:
  1. **Convenor Committee (Core Leadership)** — Convenor, Joint Convenor, Member Secretary, Joint Member Secretary, Organizing Secretary.
  2. **Assistant Organizing Secretaries** — rendered publicly using the **exact same card layout** as Core Leadership.
- **Add / Edit / Remove:** Update names (no numbers), numeric batch (`1–100`), department, focus tagline, photo URL or upload, GitHub/LinkedIn URLs, and display order.
- Cards without a photo automatically display the default white blank avatar outline.
- GitHub/LinkedIn icons only appear when a non-empty link is saved.

### User Roles & Directory
- Search registered members by name, email, **Student ID**, GitHub handle, or batch.
- **Student IDs are visible strictly here** (and on Deletion Requests) — never on public profiles or member dashboards.
- Assign:
  - **Platform Role:** `member` vs `admin`
  - **Executive Body Role:** `None`, `Convenor`, `Joint Convenor`, `Member Secretary`, `Joint Member Secretary`, `Organizing Secretary`, `Assistant Organizing Secretary`

### Deletion Requests
- Lists all members who submitted an account deletion request from their Dashboard Danger Zone, including their Student ID, batch/department, and stated reason.
- **Reject Request:** Clears the deletion flag and preserves the account.
- **Delete Completely:** Calls `DELETE /api/users/[id]`, removing the user from **both** Supabase `auth.users` (requires `SUPABASE_SERVICE_ROLE_KEY`) and `public.users`, freeing their email, Student ID, and GitHub handle for re-registration.

---

## 3. Troubleshooting Common Issues

- **Verification emails not arriving:**
  - Confirm the email isn't already inside **Supabase → Authentication → Users**.
  - Check **Supabase → Logs → Auth Logs** for `over_email_send_rate_limit` or SMTP errors.
  - Ensure **Custom SMTP** is configured for production volume.
- **GitHub/GitLab OAuth redirects to a protected Vercel preview URL:**
  - Set **Supabase → Authentication → URL Configuration → Site URL** to `https://ossccu.pro.bd` and add `https://ossccu.pro.bd/**` to **Redirect URLs**.
  - Disable Vercel Deployment Protection on the production domain.
- **Re-registering after deleting a row in Supabase Table Editor:**
  - Always delete users through the **Admin Console** (not Table Editor alone), or delete them from **both** `public.users` and **Authentication → Users**.

---

## 4. Production Security Reminders

- Keep `SUPABASE_SERVICE_ROLE_KEY` and `DATABASE_URL` **server-side only** (never prefix with `NEXT_PUBLIC_`).
- Enable **Row Level Security (RLS)** on all `public` tables (`users`, `projects`, `events`, `site_metrics`, `committee_members`).
- Enforce server-side session and `role === 'admin'` verification on all privileged API routes before public launch.
- Never share member Student IDs publicly or in GitHub issues/screenshots.
