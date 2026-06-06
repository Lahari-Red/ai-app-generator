/**
 * Thin wrapper over Zod's `safeParse` that returns a friendly, UI-ready result.
 *
 * We never call `.parse()` (which throws). Throwing would force us to rely on
 * error boundaries for what is really *expected* bad input — and boundaries
 * can't produce a precise "the `value` field should be a string" message.
 * Instead we surface human-readable issues that fallback components can show.
 *
 * Note the generic: `<S extends ZodTypeAny>` + `z.infer<S>` captures the schema
 * and returns its *output* type. (Typing the param as `ZodType<T>` would make
 * TS infer the schema's *input* type, so fields with `.default()`/`.transform()`
 * would wrongly look optional.)
 */

import type { ZodTypeAny, z } from "zod";
import type { ValidationResult } from "../types/config";

export function safeValidate<S extends ZodTypeAny>(
  schema: S,
  value: unknown,
): ValidationResult<z.infer<S>> {
  const result = schema.safeParse(value);
  if (result.success) return { ok: true, data: result.data };

  const issues = result.error.issues.map((issue) => {
    const path = issue.path.join(".") || "(root)";
    return `${path}: ${issue.message}`;
  });
  return { ok: false, issues };
}
