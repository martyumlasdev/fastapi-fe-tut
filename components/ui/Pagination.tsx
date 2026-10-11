"use client";

import Link from "next/link";

import type { PaginationProps } from "@/lib/types";

export default function Pagination({
  page,
  pages,
  total,
  size,
  onPageChange,
  hrefBase,
  queryParam = "page",
  variant = "default",
}: PaginationProps) {
  const totalPages = Math.max(pages, 1);
  const visiblePages = Array.from(
    new Set([1, page - 1, page, page + 1, totalPages]),
  )
    .filter((pageNumber) => pageNumber >= 1 && pageNumber <= totalPages)
    .sort((a, b) => a - b);

  const start = total === 0 ? 0 : (page - 1) * size + 1;
  const end = Math.min(page * size, total);
  const isDark = variant === "dark";
  const textClass = isDark ? "text-white" : "text-gray-600";
  const buttonClass = isDark
    ? "border-white text-white"
    : "border-gray-300 text-gray-700";

  function renderPageControl(pageNumber: number, label: string) {
    const className = `rounded border px-3 py-2 ${buttonClass}`;

    if (hrefBase !== undefined) {
      const separator = hrefBase.includes("?") ? "&" : "?";
      return (
        <Link
          href={`${hrefBase}${separator}${encodeURIComponent(queryParam)}=${pageNumber}`}
          aria-label={label}
          aria-current={pageNumber === page ? "page" : undefined}
          className={`${className} ${
            pageNumber === page
              ? isDark
                ? "bg-white text-gray-900"
                : "border-blue-600 bg-blue-600 text-white"
              : isDark
                ? ""
                : "hover:bg-gray-100"
          }`}
        >
          {pageNumber}
        </Link>
      );
    }

    return (
      <button
        type="button"
        aria-label={label}
        aria-current={pageNumber === page ? "page" : undefined}
        onClick={() => onPageChange(pageNumber)}
        className={`${className} ${
          pageNumber === page
            ? "border-blue-600 bg-blue-600 text-white"
            : "hover:bg-gray-100"
        }`}
      >
        {pageNumber}
      </button>
    );
  }

  function renderStepControl(
    destinationPage: number,
    label: string,
    disabled: boolean,
  ) {
    const className = `rounded border px-3 py-2 disabled:cursor-not-allowed disabled:opacity-50 ${buttonClass}`;

    if (hrefBase !== undefined) {
      if (disabled) {
        return (
          <span
            aria-disabled="true"
            className={`${className} cursor-not-allowed opacity-50`}
          >
            {label}
          </span>
        );
      }

      const separator = hrefBase.includes("?") ? "&" : "?";
      return (
        <Link
          href={`${hrefBase}${separator}${encodeURIComponent(queryParam)}=${destinationPage}`}
          className={className}
        >
          {label}
        </Link>
      );
    }

    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() => onPageChange(destinationPage)}
        className={className}
      >
        {label}
      </button>
    );
  }

  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <p className={`text-sm ${textClass}`}>
        Showing {start}–{end} of {total}
      </p>

      <nav className="flex items-center gap-2" aria-label="Pagination">
        {renderStepControl(page - 1, "Previous", page <= 1)}

        {visiblePages.map((pageNumber, index) => {
          const previousPage = visiblePages[index - 1];

          return (
            <span key={pageNumber} className="flex items-center gap-2">
              {previousPage !== undefined && pageNumber - previousPage > 1 && (
                <span aria-hidden="true" className={`px-1 ${textClass}`}>
                  …
                </span>
              )}
              {renderPageControl(pageNumber, `Go to page ${pageNumber}`)}
            </span>
          );
        })}

        <span className={`text-sm ${textClass}`}>
          Page {page} of {totalPages}
        </span>
        {renderStepControl(page + 1, "Next", page >= totalPages)}
      </nav>
    </div>
  );
}