/**
 * Per-component schemas.
 *
 * CRITICAL DESIGN RULE: every schema here is SHALLOW. It validates only the
 * fields that belong to *this* node. It never validates `children` or `fields`
 * deeply — those are arrays of `unknown` and get validated one level at a time
 * as the recursive renderer reaches them. This is what lets a single bad node
 * degrade to a fallback while its valid siblings keep rendering. If you ever
 * write one big `z.lazy()` schema and `.parse()` the whole tree, you lose
 * fail-soft and you're back to "one bad node kills the page".
 */

import { z } from "zod";

/* ------------------------------------------------------------------ */
/* Leaf components                                                     */
/* ------------------------------------------------------------------ */

export const cardSchema = z.object({
  type: z.literal("card"),
  title: z.string().min(1, "Card needs a title"),
  // Accept string or number, normalize to string for display.
  value: z.union([z.string(), z.number()]).transform(String),
  description: z.string().optional(),
  icon: z.string().optional(),
});

const columnSchema = z.object({
  key: z.string(),
  label: z.string(),
});

export const tableSchema = z.object({
  type: z.literal("table"),
  title: z.string().optional(),
  columns: z.array(columnSchema).default([]),
  // `rows: null` or missing should mean "no data" (empty state), not a crash —
  // coerce nullish to an empty array before validating.
  rows: z.preprocess(
    (v) => v ?? [],
    z.array(z.record(z.string(), z.unknown())),
  ),
  // Runtime states the config can declare. (When rows are later fed from a
  // fetch, the same flags drive the loading/error UI.)
  loading: z.boolean().optional(),
  error: z.string().optional(),
  pageSize: z.number().int().positive().default(5),
});

/* ------------------------------------------------------------------ */
/* Form (fields validated shallowly here, each field validated by the  */
/* Form component itself so one bad field doesn't break the form)      */
/* ------------------------------------------------------------------ */

export const FIELD_TYPES = [
  "text",
  "email",
  "password",
  "number",
  "textarea",
  "select",
  "checkbox",
  "date",
] as const;

export const fieldSchema = z.object({
  type: z.enum(FIELD_TYPES),
  name: z.string().min(1),
  label: z.string().optional(),
  placeholder: z.string().optional(),
  required: z.boolean().optional(),
  defaultValue: z.union([z.string(), z.number(), z.boolean()]).optional(),
  options: z
    .array(z.object({ label: z.string(), value: z.string() }))
    .optional(),
});

export const formSchema = z.object({
  type: z.literal("form"),
  title: z.string().optional(),
  submitLabel: z.string().optional(),
  // Shallow: array of unknown. The Form component validates each field with
  // `fieldSchema` individually so an unsupported field type degrades alone.
  fields: z.array(z.unknown()).default([]),
});

/* ------------------------------------------------------------------ */
/* Dashboard (composition of metric tiles — no charting libs needed)   */
/* ------------------------------------------------------------------ */

export const metricSchema = z.object({
  label: z.string(),
  value: z.union([z.string(), z.number()]).transform(String),
  trend: z.number().optional(), // e.g. 12.5 => +12.5%
});

export const dashboardSchema = z.object({
  type: z.literal("dashboard"),
  title: z.string().optional(),
  metrics: z.array(metricSchema).default([]),
});

/* ------------------------------------------------------------------ */
/* Layout container (recursion happens through `children`)             */
/* ------------------------------------------------------------------ */

export const LAYOUT_KINDS = ["grid", "flex", "stack"] as const;

export const layoutSchema = z.object({
  type: z.literal("layout"),
  layout: z.enum(LAYOUT_KINDS).default("stack"),
  // Shallow on purpose — children are validated per-node during the walk.
  children: z.array(z.unknown()).default([]),
});

export type CardProps = z.infer<typeof cardSchema>;
export type TableProps = z.infer<typeof tableSchema>;
export type FormProps = z.infer<typeof formSchema>;
export type FieldConfig = z.infer<typeof fieldSchema>;
export type DashboardProps = z.infer<typeof dashboardSchema>;
export type LayoutProps = z.infer<typeof layoutSchema>;
