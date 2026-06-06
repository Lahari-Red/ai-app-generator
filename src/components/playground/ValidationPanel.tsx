"use client";

/**
 * ValidationPanel — the consolidated status area beneath the editor.
 *
 * Two layers, in priority order:
 *   1. JSON syntax error (the text doesn't parse) — shown in red. The preview
 *      keeps showing the last valid render while this is up.
 *   2. Zod/structural issues from `collectConfigIssues` — shown as a warning
 *      list. The page still renders; each bad node also shows inline.
 * When neither is present, a calm "valid" confirmation.
 */

import type { ConfigIssue } from "../../lib/validatePage";

interface ValidationPanelProps {
  syntaxError: string | null;
  issues: ConfigIssue[];
}

export function ValidationPanel({ syntaxError, issues }: ValidationPanelProps) {
  if (syntaxError) {
    return (
      <div className="border-t border-red-200 bg-red-50 p-4 text-sm text-red-700">
        <p className="font-semibold">Invalid JSON syntax</p>
        <p className="mt-1 font-mono text-xs opacity-80">{syntaxError}</p>
        <p className="mt-2 text-xs opacity-70">
          Showing the last valid render until the JSON parses again.
        </p>
      </div>
    );
  }

  if (issues.length > 0) {
    return (
      <div className="border-t border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <p className="font-semibold">
          {issues.length} validation {issues.length === 1 ? "issue" : "issues"}
        </p>
        <ul className="mt-2 space-y-1">
          {issues.map((issue, i) => (
            <li key={i} className="text-xs">
              <span className="font-mono opacity-70">{issue.path}</span>
              {" — "}
              {issue.message}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs opacity-70">
          The page still renders; affected nodes fall back individually.
        </p>
      </div>
    );
  }

  return (
    <div className="border-t border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
      <p className="font-medium">Configuration is valid.</p>
    </div>
  );
}
