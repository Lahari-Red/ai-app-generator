"use client";

/**
 * Table — config-driven data table.
 *
 * Supports the five required states: sorting, pagination, loading, empty, and
 * error. By the time this renders, the renderer has already validated props
 * against `tableSchema`, so `columns`/`rows` are guaranteed arrays. Cell values
 * are still `unknown`, so `formatCell` defends against objects/null to make sure
 * a stray `{ name: {} }` row can never crash the page.
 */

import { useMemo, useState } from "react";
import type { TableProps } from "../../schemas/componentSchema";

type SortDir = "asc" | "desc";

function formatCell(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "object") {
    try {
      return JSON.stringify(value);
    } catch {
      return "[object]";
    }
  }
  return String(value);
}

function compareValues(a: unknown, b: unknown): number {
  const aEmpty = a === null || a === undefined;
  const bEmpty = b === null || b === undefined;
  if (aEmpty && bEmpty) return 0;
  if (aEmpty) return 1; // nullish sorts last
  if (bEmpty) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "boolean" && typeof b === "boolean") {
    return Number(a) - Number(b);
  }
  return formatCell(a).localeCompare(formatCell(b), undefined, {
    numeric: true,
  });
}

function TableShell({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {title && (
        <header className="border-b border-slate-100 px-5 py-3">
          <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
        </header>
      )}
      {children}
    </section>
  );
}

export function Table({
  title,
  columns,
  rows,
  loading,
  error,
  pageSize,
}: TableProps) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [page, setPage] = useState(0);

  // If no columns are declared, derive them from the first row's keys.
  const resolvedColumns = useMemo(() => {
    if (columns.length > 0) return columns;
    const first = rows[0];
    return first ? Object.keys(first).map((k) => ({ key: k, label: k })) : [];
  }, [columns, rows]);

  const sortedRows = useMemo(() => {
    if (!sortKey) return rows;
    return [...rows].sort((r1, r2) => {
      const cmp = compareValues(r1[sortKey], r2[sortKey]);
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [rows, sortKey, sortDir]);

  const pageCount = Math.max(1, Math.ceil(sortedRows.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const start = safePage * pageSize;
  const pageRows = sortedRows.slice(start, start + pageSize);

  function toggleSort(key: string) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(0);
  }

  // --- Error state ---
  if (error) {
    return (
      <TableShell title={title}>
        <div className="p-6 text-sm text-red-600">
          <p className="font-medium">Failed to load data</p>
          <p className="mt-1 opacity-80">{error}</p>
        </div>
      </TableShell>
    );
  }

  // --- Loading state ---
  if (loading) {
    return (
      <TableShell title={title}>
        <div className="space-y-3 p-5" aria-busy="true" aria-live="polite">
          {Array.from({ length: Math.min(pageSize, 5) }).map((_, i) => (
            <div
              key={i}
              className="h-9 animate-pulse rounded-md bg-slate-100"
            />
          ))}
        </div>
      </TableShell>
    );
  }

  // --- Empty state ---
  if (sortedRows.length === 0 || resolvedColumns.length === 0) {
    return (
      <TableShell title={title}>
        <div className="p-10 text-center text-sm text-slate-400">
          No data available.
        </div>
      </TableShell>
    );
  }

  // --- Data state ---
  return (
    <TableShell title={title}>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              {resolvedColumns.map((col) => {
                const active = sortKey === col.key;
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={
                      active
                        ? sortDir === "asc"
                          ? "ascending"
                          : "descending"
                        : "none"
                    }
                    className="px-5 py-3"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort(col.key)}
                      className="inline-flex items-center gap-1 font-medium hover:text-slate-800"
                    >
                      {col.label}
                      <span className="text-[10px] text-slate-400">
                        {active ? (sortDir === "asc" ? "▲" : "▼") : "↕"}
                      </span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pageRows.map((row, i) => (
              <tr key={start + i} className="hover:bg-slate-50">
                {resolvedColumns.map((col) => (
                  <td key={col.key} className="px-5 py-3 text-slate-700">
                    {formatCell(row[col.key])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {sortedRows.length > pageSize && (
        <footer className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-sm text-slate-500">
          <span>
            {start + 1}–{Math.min(start + pageSize, sortedRows.length)} of{" "}
            {sortedRows.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage(safePage - 1)}
              disabled={safePage === 0}
              className="rounded-md border border-slate-200 px-3 py-1 disabled:opacity-40 enabled:hover:bg-slate-50"
            >
              Prev
            </button>
            <span className="tabular-nums">
              {safePage + 1} / {pageCount}
            </span>
            <button
              type="button"
              onClick={() => setPage(safePage + 1)}
              disabled={safePage >= pageCount - 1}
              className="rounded-md border border-slate-200 px-3 py-1 disabled:opacity-40 enabled:hover:bg-slate-50"
            >
              Next
            </button>
          </div>
        </footer>
      )}
    </TableShell>
  );
}
