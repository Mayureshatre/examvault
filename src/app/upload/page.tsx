"use client";

import { useState, useRef, FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { UploadCloud, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { tablesDB, storage, ID, APPWRITE_CONFIG } from "@/lib/appwrite";

const SEMESTERS = [
  "Sem 1",
  "Sem 2",
  "Sem 3",
  "Sem 4",
  "Sem 5",
  "Sem 6",
  "Sem 7",
  "Sem 8",
];
const MAX_FILE_SIZE_MB = 10;

export default function UploadPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [semester, setSemester] = useState("Sem 5");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    setError(null);
    setSuccess(false);
    const selected = e.target.files?.[0] ?? null;

    if (!selected) {
      setFile(null);
      return;
    }

    if (selected.type !== "application/pdf") {
      setError("Please select a valid PDF file.");
      setFile(null);
      return;
    }

    if (selected.size === 0) {
      setError("The selected PDF file is empty (0 bytes).");
      setFile(null);
      return;
    }

    if (selected.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(`File size must be under ${MAX_FILE_SIZE_MB} MB.`);
      setFile(null);
      return;
    }

    setFile(selected);
    if (!title) {
      setTitle(selected.name.replace(/\.pdf$/i, ""));
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    const normalizedSubject = subject.trim().toUpperCase();
    const cleanTitle =
      title.trim() || file?.name.replace(/\.pdf$/i, "") || "Untitled Paper";

    if (!file) {
      setError("Please select a PDF file to upload.");
      return;
    }
    if (!normalizedSubject) {
      setError("Please enter a subject name (e.g., TOC, DBMS).");
      return;
    }

    setSubmitting(true);
    let uploadedFileId: string | null = null;

    try {
      // 1. Upload PDF to Appwrite Storage
      const uploadedFile = await storage.createFile(
        APPWRITE_CONFIG.bucketId,
        ID.unique(),
        file,
      );
      uploadedFileId = uploadedFile.$id;

      // 2. Save metadata to Appwrite TablesDB
      await tablesDB.createRow({
        databaseId: APPWRITE_CONFIG.databaseId,
        tableId: APPWRITE_CONFIG.tableId,
        rowId: ID.unique(),
        data: {
          title: cleanTitle,
          subject: normalizedSubject,
          semester,
          fileId: uploadedFileId,
        },
      });

      // Reset form so user can upload another paper immediately
      setFile(null);
      setTitle("");
      setSubject("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      setSuccess(true);
      setTimeout(() => router.push("/"), 1200);
    } catch (err) {
      if (uploadedFileId) {
        try {
          await storage.deleteFile(APPWRITE_CONFIG.bucketId, uploadedFileId);
        } catch {
          // Ignore rollback failure if Delete permission is disabled
        }
      }
      setError(
        err instanceof Error ? err.message : "Upload failed. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          Upload Exam Paper
        </h1>
        <p className="text-sm text-gray-600">
          Upload a PDF paper and tag it with its subject and semester.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>Paper uploaded successfully! Redirecting to Browse...</span>
          </div>
        )}

        {/* PDF Input */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-800">
            PDF File <span className="text-red-500">*</span>
          </label>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 px-4 py-6 transition hover:border-blue-400 hover:bg-blue-50/40">
            <UploadCloud className="mb-2 h-8 w-8 text-gray-400" />
            <span className="text-sm font-medium text-gray-800">
              {file ? file.name : "Click to choose a PDF file"}
            </span>
            <span className="mt-1 text-xs text-gray-500">
              PDF only, up to {MAX_FILE_SIZE_MB} MB
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        {/* Paper Title */}
        <div>
          <label
            htmlFor="title"
            className="mb-1.5 block text-sm font-medium text-gray-800"
          >
            Paper Title (optional)
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setSuccess(false);
            }}
            placeholder="e.g., End-Sem Nov 2025"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        {/* Subject & Semester */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="subject"
              className="mb-1.5 block text-sm font-medium text-gray-800"
            >
              Subject Name <span className="text-red-500">*</span>
            </label>
            <input
              id="subject"
              type="text"
              required
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setSuccess(false);
              }}
              placeholder="e.g., TOC, DBMS, OS"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm uppercase text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="semester"
              className="mb-1.5 block text-sm font-medium text-gray-800"
            >
              Semester <span className="text-red-500">*</span>
            </label>
            <select
              id="semester"
              value={semester}
              onChange={(e) => {
                setSemester(e.target.value);
                setSuccess(false);
              }}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {SEMESTERS.map((sem) => (
                <option key={sem} value={sem} className="text-gray-900">
                  {sem}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Uploading...
            </>
          ) : (
            "Upload Exam Paper"
          )}
        </button>
      </form>
    </div>
  );
}
