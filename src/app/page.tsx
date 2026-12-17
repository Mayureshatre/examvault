"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ExternalLink,
  FileText,
  Filter,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import {
  tablesDB,
  storage,
  Query,
  APPWRITE_CONFIG,
  getPaperViewUrl,
} from "@/lib/appwrite";
import { ExamPaper } from "@/types/paper";

export default function BrowsePage() {
  const [papers, setPapers] = useState<ExamPaper[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string>("ALL");
  const [loading, setLoading] = useState<boolean>(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPapers() {
      setLoading(true);
      setError(null);

      try {
        const queries = [Query.orderDesc("$createdAt"), Query.limit(100)];
        if (selectedSubject !== "ALL") {
          queries.push(Query.equal("subject", selectedSubject));
        }

        const response = await tablesDB.listRows<ExamPaper>({
          databaseId: APPWRITE_CONFIG.databaseId,
          tableId: APPWRITE_CONFIG.tableId,
          queries,
        });

        setPapers(response.rows);

        if (selectedSubject === "ALL") {
          const uniqueSubjects = Array.from(
            new Set(response.rows.map((row) => row.subject)),
          ).sort();
          setSubjects(uniqueSubjects);
        }
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load exam papers.",
        );
      } finally {
        setLoading(false);
      }
    }

    fetchPapers();
  }, [selectedSubject]);

  async function handleDelete(paper: ExamPaper) {
    const confirmed = window.confirm(
      `Delete "${paper.title}" (${paper.subject})?`,
    );
    if (!confirmed) return;

    setDeletingId(paper.$id);
    setError(null);

    try {
      // 1. Delete the database row first so users never see a broken PDF link
      await tablesDB.deleteRow({
        databaseId: APPWRITE_CONFIG.databaseId,
        tableId: APPWRITE_CONFIG.tableId,
        rowId: paper.$id,
      });

      // 2. Delete the PDF from Storage (ignore 404 if file was already removed)
      try {
        await storage.deleteFile(APPWRITE_CONFIG.bucketId, paper.fileId);
      } catch (storageErr) {
        console.warn(
          "Row deleted, but storage file cleanup failed:",
          storageErr,
        );
      }

      // 3. Remove from local state immediately
      const updatedPapers = papers.filter((item) => item.$id !== paper.$id);
      setPapers(updatedPapers);

      if (selectedSubject === "ALL") {
        const uniqueSubjects = Array.from(
          new Set(updatedPapers.map((row) => row.subject)),
        ).sort();
        setSubjects(uniqueSubjects);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete exam paper.",
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Exam Papers
          </h1>
          <p className="text-sm text-gray-600">
            Select a subject to filter or click any paper to open the PDF in a
            new tab.
          </p>
        </div>
      </div>

      {/* Subject Filter Buttons */}
      {subjects.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-gray-200 bg-white p-3">
          <span className="mr-1 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-gray-500">
            <Filter className="h-3.5 w-3.5" />
            Subject:
          </span>
          <button
            onClick={() => setSelectedSubject("ALL")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              selectedSubject === "ALL"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            All
          </button>
          {subjects.map((subject) => (
            <button
              key={subject}
              onClick={() => setSelectedSubject(subject)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                selectedSubject === subject
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {subject}
            </button>
          ))}
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* States: Loading / Empty / List */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-gray-500">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Loading papers...
        </div>
      ) : papers.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-white py-16 text-center">
          <FileText className="mb-3 h-10 w-10 text-gray-400" />
          <p className="text-base font-medium text-gray-900">
            No exam papers found
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {selectedSubject === "ALL"
              ? "Get started by uploading the first exam paper."
              : `No papers uploaded for ${selectedSubject} yet.`}
          </p>
          <Link
            href="/upload"
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Upload className="h-4 w-4" />
            Upload Paper
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {papers.map((paper) => {
            const isDeleting = deletingId === paper.$id;

            return (
              <div
                key={paper.$id}
                className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-400 hover:shadow-md"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                      {paper.subject}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                        {paper.semester}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(paper)}
                        disabled={isDeleting}
                        title="Delete paper"
                        aria-label={`Delete ${paper.title}`}
                        className="rounded-md p-1 text-gray-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        {isDeleting ? (
                          <Loader2 className="h-4 w-4 animate-spin text-red-600" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <a
                    href={getPaperViewUrl(paper.fileId)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="line-clamp-2 text-base font-semibold text-gray-900 hover:text-blue-600"
                  >
                    {paper.title}
                  </a>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-500">
                  <span>{new Date(paper.$createdAt).toLocaleDateString()}</span>
                  <a
                    href={getPaperViewUrl(paper.fileId)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-blue-600 hover:underline"
                  >
                    Open PDF
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
