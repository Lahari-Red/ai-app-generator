/**
 * DashboardStats — a responsive grid of metric tiles.
 *
 * No charting libraries: a "dashboard" here is a composition of metric tiles,
 * each with an optional trend indicator (positive = green/up, negative =
 * red/down). Props are pre-validated against `dashboardSchema`, so `metrics` is
 * guaranteed to be an array; an empty array shows a graceful empty state.
 */

import type { DashboardProps } from "../../schemas/componentSchema";

function Trend({ trend }: { trend: number }) {
  const positive = trend >= 0;
  const classes = positive
    ? "bg-emerald-50 text-emerald-600"
    : "bg-red-50 text-red-600";
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium ${classes}`}
    >
      <span aria-hidden>{positive ? "▲" : "▼"}</span>
      {Math.abs(trend)}%
      <span className="sr-only">
        {positive ? "increase" : "decrease"} of {Math.abs(trend)} percent
      </span>
    </span>
  );
}

export function DashboardStats({ title, metrics }: DashboardProps) {
  if (metrics.length === 0) {
    return (
      <section className="rounded-xl border border-dashed border-slate-200 p-10 text-center text-sm text-slate-400">
        No metrics to display.
      </section>
    );
  }

  return (
    <section className="space-y-4">
      {title && (
        <h3 className="text-base font-semibold text-slate-800">{title}</h3>
      )}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric, i) => (
          <div
            key={metric.label + i}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm font-medium text-slate-500">
              {metric.label}
            </p>
            <div className="mt-2 flex items-end justify-between gap-2">
              <span className="text-3xl font-semibold tracking-tight text-slate-900">
                {metric.value}
              </span>
              {metric.trend !== undefined && <Trend trend={metric.trend} />}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
