"use client";

/**
 * SampleSelector — dropdown to load one of the built-in sample configs.
 */

import { sampleConfigs } from "../../lib/sampleConfigs";

interface SampleSelectorProps {
  value: string;
  onSelect: (id: string) => void;
}

export function SampleSelector({ value, onSelect }: SampleSelectorProps) {
  return (
    <label className="flex items-center gap-2 text-sm text-slate-300">
      <span className="hidden sm:inline">Sample:</span>
      <select
        value={value}
        onChange={(e) => onSelect(e.target.value)}
        className="rounded-md border border-slate-600 bg-slate-800 px-3 py-1.5 text-sm text-slate-100 outline-none focus:border-slate-400"
      >
        {sampleConfigs.map((sample) => (
          <option key={sample.id} value={sample.id}>
            {sample.name}
          </option>
        ))}
      </select>
    </label>
  );
}
