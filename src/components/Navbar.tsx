"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Upload } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-semibold text-gray-900"
        >
          <FileText className="h-5 w-5 text-blue-600" />
          <span>ExamVault</span>
        </Link>

        <nav className="flex items-center gap-3">
          <Link
            href="/"
            className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
              pathname === "/"
                ? "bg-blue-50 text-blue-700"
                : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            }`}
          >
            Browse Papers
          </Link>
          <Link
            href="/upload"
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
              pathname === "/upload"
                ? "bg-blue-700 text-white"
                : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            <Upload className="h-4 w-4" />
            Upload Paper
          </Link>
        </nav>
      </div>
    </header>
  );
}
