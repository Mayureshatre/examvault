# ExamVault — Exam Paper Repository MVP

A lightweight, full-stack web application for uploading, filtering, browsing, and managing exam paper PDFs. Built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Appwrite Cloud** (`TablesDB` + `Storage`).

- **Live Demo:** `[Paste your Vercel URL here]`
- **Repository:** `[Paste your GitHub URL here]`

---

## Features

- **Upload Exam Papers (`/upload`):** Upload PDF files tagged with **Subject Name** (auto-normalized to uppercase) and **Semester** (`Sem 1`–`Sem 8`), plus an optional title (defaults to the filename).
- **Client & Backend Validation:** Rejects non-PDF files, 0-byte empty files, and files exceeding 10 MB before upload, paired with Appwrite bucket-level `pdf` extension enforcement.
- **Browse Papers (`/`):** Fetches and displays uploaded papers sorted by newest first (`$createdAt` descending).
- **Server-Side Subject Filtering:** Dynamically renders subject filter pills and queries Appwrite using an indexed `Query.equal('subject', ...)` filter.
- **Inline PDF Viewing:** Clicking a paper opens the PDF directly in a new browser tab via Appwrite's `getFileView`.
- **Safe Deletion:** Removes the database row first to prevent broken `404` links, then cleans up the associated PDF from Appwrite Storage.

---

## Tech Stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, Lucide Icons
- **Backend / BaaS:** Appwrite Cloud (`TablesDB` for metadata, `Storage` for PDFs)
- **Deployment:** Vercel

---

## Appwrite Setup

1. **Create a Project** in [Appwrite Cloud](https://cloud.appwrite.io) and register your **Web Platforms** under *Overview → Platforms*:
   - `localhost` (for local development)
   - Your deployed Vercel hostname (e.g., `your-app.vercel.app`)
2. **Create a Storage Bucket** (e.g., `exam-papers`):
   - **Allowed file extensions:** `pdf`
   - **Permissions:** `Any` → `Create`, `Read`, `Delete` *(MVP only)*
3. **Create a Database & Table** (e.g., `papers-db` → `papers`):
   - **Columns** (all required strings):
     - `title` (size `255`)
     - `subject` (size `50`)
     - `semester` (size `20`)
     - `fileId` (size `100`)
   - **Index:** `subject_idx` — Type: `Key`, Column: `subject`, Order: `ASC`
   - **Permissions:** `Any` → `Create`, `Read`, `Delete` *(MVP only)*

---

## Local Development

1. **Clone the repository and install dependencies:**
   ```bash
   git clone <your-repo-url>
   cd exam-paper-mvp
   npm install