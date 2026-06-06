/**
 * Card — a leaf component. Kept intentionally simple: by the time it renders,
 * the renderer has already validated its props against `cardSchema`, so it can
 * trust `title` and `value` exist. It still degrades visually with sensible
 * defaults for the optional fields.
 */

import type { CardProps } from "../../schemas/componentSchema";

export function Card({ title, value, description, icon }: CardProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        {icon && (
          <span aria-hidden className="text-slate-400">
            {/* Icon name is passed as a string; wire to your icon set of choice. */}
            {icon}
          </span>
        )}
      </div>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
        {value}
      </p>
      {description && (
        <p className="mt-1 text-sm text-slate-400">{description}</p>
      )}
    </div>
  );
}
