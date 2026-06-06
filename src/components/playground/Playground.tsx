"use client";

/**
 * Playground — the application's main surface.
 *
 * Left: Monaco JSON editor + validation panel.
 * Right: live preview rendered from the LAST VALID config.
 *
 * Real-time: every keystroke flows through the store, which only swaps the
 * rendered config when the text parses — so invalid JSON never blanks the
 * preview. Structural (Zod) issues are aggregated for the panel while the
 * page still renders, with bad nodes falling back individually.
 */

import { useMemo } from "react";
import { useAppStore } from "../../store/useAppStore";
import { useRenderer } from "../../hooks/useRenderer";
import { collectConfigIssues } from "../../lib/validatePage";
import { JsonEditor } from "./JsonEditor";
import { ValidationPanel } from "./ValidationPanel";
import { SampleSelector } from "./SampleSelector";

export function Playground() {
  const editorText = useAppStore((s) => s.editorText);
  const lastValidConfig = useAppStore((s) => s.lastValidConfig);
  const syntaxError = useAppStore((s) => s.syntaxError);
  const selectedSampleId = useAppStore((s) => s.selectedSampleId);
  const setEditorText = useAppStore((s) => s.setEditorText);
  const loadSample = useAppStore((s) => s.loadSample);

  const issues = useMemo(
    () => collectConfigIssues(lastValidConfig),
    [lastValidConfig],
  );
  const { title, content } = useRenderer(lastValidConfig);

  return (
    <div className="flex h-screen flex-col bg-slate-100">
      <header className="flex items-center justify-between gap-4 bg-slate-900 px-5 py-3">
        <div>
          <h1 className="text-sm font-semibold text-white">
            AI App Generator
          </h1>
          <p className="text-xs text-slate-400">
            Metadata-driven runtime · edit JSON, render live
          </p>
        </div>
        <SampleSelector value={selectedSampleId} onSelect={loadSample} />
      </header>

      <main className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Left: editor + validation */}
        <section className="flex h-[55vh] min-h-0 flex-col border-slate-200 lg:h-auto lg:w-1/2 lg:border-r">
          <div className="min-h-0 flex-1">
            <JsonEditor value={editorText} onChange={setEditorText} />
          </div>
          <div className="max-h-56 shrink-0 overflow-auto">
            <ValidationPanel syntaxError={syntaxError} issues={issues} />
          </div>
        </section>

        {/* Right: live preview */}
        <section className="min-h-0 flex-1 overflow-auto bg-slate-50 lg:w-1/2">
          <div className="mx-auto max-w-4xl space-y-6 p-6">
            {title && (
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                {title}
              </h2>
            )}
            {content}
          </div>
        </section>
      </main>
    </div>
  );
}
