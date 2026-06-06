"use client";

/**
 * DynamicForm — renders a form from a `fields` config array.
 *
 * This is the renderer's fail-soft pattern applied one level down: every field
 * is validated INDIVIDUALLY against `fieldSchema`. An unknown field type or a
 * malformed field degrades to an inline fallback while every valid field around
 * it keeps working and the form stays submittable.
 *
 * React Hook Form drives the form; the validation schema is built dynamically
 * from ONLY the valid fields and applied via `zodResolver`, so validation is
 * real Zod validation, per field, with messages surfaced under each input.
 */

import { useEffect, useMemo } from "react";
import {
  useForm,
  type FieldValues,
  type Resolver,
  type SubmitHandler,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import {
  FIELD_TYPES,
  fieldSchema,
  type FieldConfig,
  type FormProps,
} from "../../schemas/componentSchema";
import { safeValidate } from "../../lib/validator";
import {
  InvalidComponentFallback,
  UnsupportedComponentFallback,
} from "../shared/Fallbacks";

/* ------------------------------------------------------------------ */
/* Per-field resolution (valid field vs. inline fallback)             */
/* ------------------------------------------------------------------ */

type FormItem =
  | { kind: "field"; field: FieldConfig }
  | { kind: "fallback"; node: React.ReactNode };

export function resolveField(raw: unknown, key: number): FormItem {
  if (!raw || typeof raw !== "object") {
    return {
      kind: "fallback",
      node: (
        <InvalidComponentFallback
          key={key}
          message="Each field must be an object."
        />
      ),
    };
  }

  const type = (raw as { type?: unknown }).type;
  // Known-but-unsupported field type → friendly, field-scoped message.
  if (
    typeof type === "string" &&
    !(FIELD_TYPES as readonly string[]).includes(type)
  ) {
    return {
      kind: "fallback",
      node: <UnsupportedComponentFallback key={key} type={type} />,
    };
  }

  const result = safeValidate(fieldSchema, raw);
  if (!result.ok) {
    return {
      kind: "fallback",
      node: (
        <InvalidComponentFallback
          key={key}
          message="Invalid field configuration."
          issues={result.issues}
        />
      ),
    };
  }

  return { kind: "field", field: result.data };
}

/* ------------------------------------------------------------------ */
/* Field config -> Zod validator                                       */
/* ------------------------------------------------------------------ */

export function buildFieldSchema(field: FieldConfig): z.ZodTypeAny {
  const label = field.label ?? field.name;
  const required = field.required ?? false;

  switch (field.type) {
    case "email":
      return required
        ? z
            .string()
            .min(1, `${label} is required`)
            .email("Enter a valid email address")
        : z.union([z.literal(""), z.string().email("Enter a valid email")]);

    case "number": {
      // Normalize: "" / null -> undefined; numeric strings -> number; leave
      // unparseable values as-is so z.number() reports a type error.
      const toNumber = (v: unknown) => {
        if (v === "" || v == null) return undefined;
        if (typeof v === "number") return v;
        const n = Number(v);
        return Number.isNaN(n) ? v : n;
      };
      const base = z.number({
        required_error: `${label} is required`,
        invalid_type_error: `${label} must be a number`,
      });
      return z.preprocess(toNumber, required ? base : base.optional());
    }

    case "checkbox":
      return required
        ? z.literal(true, {
            errorMap: () => ({ message: `${label} is required` }),
          })
        : z.boolean().optional();

    // text, password, textarea, select, date
    default:
      return required
        ? z.string().min(1, `${label} is required`)
        : z.string().optional();
  }
}

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

const inputClass =
  "w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-300";

export function DynamicForm({ title, submitLabel, fields }: FormProps) {
  const items = useMemo(
    () => fields.map((raw, i) => resolveField(raw, i)),
    [fields],
  );

  const validFields = useMemo(
    () =>
      items.flatMap((item) => (item.kind === "field" ? [item.field] : [])),
    [items],
  );

  // Structural signature — when the set of valid fields changes (e.g. live
  // editing in the playground), reset the form so RHF picks up new defaults.
  const signature = useMemo(
    () =>
      JSON.stringify(
        validFields.map((f) => [f.name, f.type, f.required, f.defaultValue]),
      ),
    [validFields],
  );

  const schema = useMemo(() => {
    const shape: Record<string, z.ZodTypeAny> = {};
    for (const f of validFields) shape[f.name] = buildFieldSchema(f);
    return z.object(shape);
  }, [validFields]);

  const defaultValues = useMemo<FieldValues>(() => {
    const dv: FieldValues = {};
    for (const f of validFields) {
      dv[f.name] =
        f.defaultValue ?? (f.type === "checkbox" ? false : "");
    }
    return dv;
  }, [validFields]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isSubmitSuccessful },
  } = useForm<FieldValues>({
    resolver: zodResolver(schema) as Resolver<FieldValues>,
    defaultValues,
  });

  useEffect(() => {
    reset(defaultValues);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature]);

  const onSubmit: SubmitHandler<FieldValues> = (data) => {
    // Config-driven forms can't carry a JS handler, so we surface the result.
    // Replace with your own side effect (API call, etc.).
    // eslint-disable-next-line no-console
    console.log("[DynamicForm] submitted:", data);
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      {title && (
        <h3 className="mb-4 text-base font-semibold text-slate-800">{title}</h3>
      )}

      {isSubmitSuccessful ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          <p className="font-medium">Submitted successfully.</p>
          <button
            type="button"
            onClick={() => reset(defaultValues)}
            className="mt-3 rounded-md border border-emerald-300 px-3 py-1 text-emerald-700 hover:bg-emerald-100"
          >
            Submit another
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {items.map((item, i) => {
            if (item.kind === "fallback") return item.node;

            const f = item.field;
            const label = f.label ?? f.name;
            const error = errors[f.name]?.message as string | undefined;

            return (
              <div key={f.name + i} className="space-y-1.5">
                {f.type !== "checkbox" && (
                  <label
                    htmlFor={f.name}
                    className="block text-sm font-medium text-slate-600"
                  >
                    {label}
                    {f.required && <span className="text-red-500"> *</span>}
                  </label>
                )}

                {f.type === "textarea" ? (
                  <textarea
                    id={f.name}
                    rows={4}
                    placeholder={f.placeholder}
                    className={inputClass}
                    {...register(f.name)}
                  />
                ) : f.type === "select" ? (
                  <select
                    id={f.name}
                    className={inputClass}
                    {...register(f.name)}
                  >
                    <option value="">
                      {f.placeholder ?? "Select an option"}
                    </option>
                    {(f.options ?? []).map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                ) : f.type === "checkbox" ? (
                  <label className="flex items-center gap-2 text-sm text-slate-600">
                    <input
                      id={f.name}
                      type="checkbox"
                      className="h-4 w-4 rounded border-slate-300"
                      {...register(f.name)}
                    />
                    {label}
                    {f.required && <span className="text-red-500"> *</span>}
                  </label>
                ) : (
                  <input
                    id={f.name}
                    type={f.type}
                    placeholder={f.placeholder}
                    className={inputClass}
                    {...register(f.name)}
                  />
                )}

                {error && <p className="text-xs text-red-500">{error}</p>}
              </div>
            );
          })}

          {validFields.length > 0 && (
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {submitLabel ?? "Submit"}
            </button>
          )}
        </form>
      )}
    </section>
  );
}
