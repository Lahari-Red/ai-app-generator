"use client";

/**
 * JsonEditor — thin wrapper around Monaco's React binding.
 *
 * `@monaco-editor/react` is SSR-safe (it renders the `loading` placeholder on
 * the server and initializes Monaco on mount), so importing it directly inside
 * a "use client" component is fine. If you ever hit an SSR edge case, wrap this
 * import with `next/dynamic({ ssr: false })`.
 */

import Editor from "@monaco-editor/react";

interface JsonEditorProps {
  value: string;
  onChange: (value: string) => void;
}

export function JsonEditor({ value, onChange }: JsonEditorProps) {
  return (
    <Editor
      language="json"
      theme="vs-dark"
      value={value}
      onChange={(next) => onChange(next ?? "")}
      loading={
        <div className="flex h-full w-full items-center justify-center bg-slate-900 text-sm text-slate-400">
          Loading editor…
        </div>
      }
      options={{
        minimap: { enabled: false },
        fontSize: 13,
        lineNumbers: "on",
        scrollBeyondLastLine: false,
        tabSize: 2,
        wordWrap: "on",
        automaticLayout: true,
        formatOnPaste: true,
      }}
    />
  );
}
