"use client";

/**
 * Global app state (Zustand).
 *
 * The crucial behavior for the playground lives here: `lastValidConfig` only
 * updates when the editor text successfully `JSON.parse`s. When the text is
 * mid-edit and syntactically broken, we keep the previous `lastValidConfig`
 * (so the preview never blanks) and just record `syntaxError` for the panel.
 *
 * Note: Zod/structural validation is NOT done here — that's the renderer's and
 * `collectConfigIssues`' job. This store only distinguishes "is it valid JSON".
 */

import { create } from "zustand";
import { sampleConfigs } from "../lib/sampleConfigs";

type ParseResult =
  | { ok: true; value: unknown }
  | { ok: false; error: string };

function tryParse(text: string): ParseResult {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Invalid JSON" };
  }
}

interface AppState {
  editorText: string;
  /** The last text that parsed successfully — this drives the live preview. */
  lastValidConfig: unknown;
  /** JSON.parse error for the current text, or null if it parses. */
  syntaxError: string | null;
  selectedSampleId: string;

  setEditorText: (text: string) => void;
  loadSample: (id: string) => void;
}

const initial = sampleConfigs[0];

export const useAppStore = create<AppState>((set) => ({
  editorText: JSON.stringify(initial.config, null, 2),
  lastValidConfig: initial.config,
  syntaxError: null,
  selectedSampleId: initial.id,

  setEditorText: (text) =>
    set(() => {
      const parsed = tryParse(text);
      if (parsed.ok) {
        return { editorText: text, lastValidConfig: parsed.value, syntaxError: null };
      }
      // Keep lastValidConfig untouched -> preview stays on screen.
      return { editorText: text, syntaxError: parsed.error };
    }),

  loadSample: (id) =>
    set(() => {
      const sample =
        sampleConfigs.find((s) => s.id === id) ?? sampleConfigs[0];
      return {
        selectedSampleId: sample.id,
        editorText: JSON.stringify(sample.config, null, 2),
        lastValidConfig: sample.config,
        syntaxError: null,
      };
    }),
}));
