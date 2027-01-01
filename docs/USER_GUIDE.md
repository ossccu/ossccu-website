# OSSCCU Member & Feature Usage Guide

Welcome to the **Open Source Software Community at City University (OSSCCU)** platform! This guide walks through every feature available to visitors and registered community members.

---

## 1. Exploring the Platform (No Account Required)

- **Home (`/`):** Overview of the community, live metrics (Community Members, Approved Projects, Total Visitors), featured repositories, upcoming workshops/bootcamps, and the **Builders of OSSCCU** 3D contributor carousel.
- **Projects (`/projects`):** Browse all approved community repositories with category filters, live search, GitHub stats (stars/forks), and one-click `git clone` command copy.
- **Events (`/events`):** View upcoming, ongoing, and past **Workshops** and **Bootcamps** with registration links.
- **About (`/about`):** Learn about OSSCCU's mission, vision, core tenets, **Convenor Committee**, and **Assistant Organizing Secretaries**.
- **Contact (`/contact`):** Reach out to the community team or join the official GitHub, Facebook, and WhatsApp groups.
- **Public Profiles (`/[username]`):** View any member's public developer profile using their GitHub or GitLab handle (e.g., `/Rifat-Shahariar`). **Student IDs are never shown publicly.**

---

## 2. Creating an Account & Signing In

Click **Sign In** in the top navigation bar.

### Option A — Email & Password Registration
1. Switch to the **Register Account** tab.
2. Fill in all required fields:
   - **Full Name:** Letters only (numbers are not allowed).
   - **Student ID:** Digits only (stored privately — visible **only** to admins).
   - **Batch:** Numeric value between **`1` and `100`** (e.g., `60`, not `Batch 60`).
   - **Academic Department:** Choose from the 10 City University departments.
   - **GitHub Username:** Must be an existing, valid GitHub account.
   - **Email Address & Password** (minimum 6 characters).
3. Click **Complete Registration**.
4. Open the confirmation email in your inbox (check **Spam / Junk** if missing) and click the verification link.
   - You can also click **Resend Email** after the 30-second cooldown if needed.
5. Return to the site and **Sign In** — you will go straight to `/dashboard` (no extra onboarding step).

### Option B — GitHub or GitLab OAuth
1. Click **GitHub** or **GitLab** in the Sign In modal.
2. Authorize the application.
3. On your **first login**, you'll be redirected to **Complete Your Profile (`/onboarding`)** to provide your **Full Name**, **Student ID** (digits only), **Batch** (`1–100`), and **Department**.
4. Once saved, you'll be taken straight to `/dashboard`.

---

## 3. Managing Your Dashboard (`/dashboard`)

Your dashboard is organized into 4 tabs:

### My Projects
- **Submit Project:** Click **Submit Project** (top bar or dashboard) to share a repository.
  - **Cover Image** is optional — upload an image file (PNG/JPG/WebP, max 5 MB), paste a URL, pick a preset, or leave blank for a clean default gradient.
  - New submissions start as **Pending Review** until reviewed by an admin.
- **Filter Tabs:** Track **All**, **Approved & Live**, **Pending Review**, and **Rejected** submissions.
  - If a project is rejected, moderator feedback is displayed so you know what to fix before clicking **Resubmit**.
- **Pin Flagship Projects:** Click the pin icon on up to **2 projects** to feature them at the top of your public `/[username]` profile.
- **Edit / Delete:** Update details or remove any of your own projects.

### Saved Bookmarks
- Click the bookmark (ribbon) icon on any project card across `/projects` or profiles to save it for quick access here.

### Handles & Profiles
- **Upload Avatar:** Hover over your profile photo and click **Change** to open the circular cropper (drag and zoom), then save.
- **Institutional Credentials (Read-Only):** Name, university email, department, batch, and role badges are locked from self-editing to keep records accurate. Contact an admin if a correction is needed.
- **External Handles:** Add or update your GitHub, GitLab, LinkedIn, Codeforces, LeetCode, HackerRank, CodeChef, and Personal Portfolio links.

### Account Security & Danger Zone
- **Change Password:** Update your account password directly from this tab.
- **Request Account Deletion:** If you want your account permanently removed:
  1. Click **Request Account Deletion** in the red **Danger Zone** card.
  2. Type your handle/name exactly to confirm and optionally add a reason.
  3. Click **Submit Deletion Request**.
  4. An admin will review and either approve (permanently deleting your auth and database records) or reject the request. You can also **Cancel Deletion Request** while it is pending.

---

## 4. Role Badges Explained

Every public profile displays your **Platform Role** (and your **Executive Committee Role** alongside it if assigned):
- **Community Member:** Standard registered member.
- **Admin:** Platform administrator / executive moderator.
- **Executive Body Badge** (e.g., *Convenor*, *Joint Convenor*, *Member Secretary*, *Joint Member Secretary*, *Organizing Secretary*, *Assistant Organizing Secretary*): Assigned strictly by admins.

---

## 5. Need Help or Want to Contribute?

- Found a bug or have a feature idea? [Open a GitHub Issue](https://github.com/ossccu/ossccu-website/issues).
- Want to help build OSSCCU? Read our [Contributing Guide](../CONTRIBUTING.md).
- General questions: visit [https://ossccu.pro.bd/contact](https://ossccu.pro.bd/contact).
