/**
 * Types for the dynamic rendering engine.
 *
 * Key idea: everything that comes in from JSON is UNTRUSTED. We model the raw
 * input as loosely as possible (`RawNode`) and only ever trust a node's shape
 * AFTER it has been validated by its component schema. Validated/typed props
 * are derived per-component via `z.infer` in the schema files, so this file
 * stays deliberately permissive.
 */

import type { ComponentType } from "react";
import type { ZodType } from "zod";

/** A render function passed down to container components so they can recurse. */
export type RenderChild = (child: unknown, key: React.Key) => React.ReactNode;

/**
 * The raw, pre-validation shape of any node in the config tree.
 * `type` *should* be a string but we can't assume it — that's the renderer's job.
 */
export type RawNode = {
  type?: unknown;
  [key: string]: unknown;
};

/** Any component that the renderer can mount. It always *may* receive renderChild. */
export type DynamicComponentProps = Record<string, unknown> & {
  renderChild?: RenderChild;
};

/** A single entry in the component registry: the React component + its validator. */
export interface RegistryEntry {
  component: ComponentType<any>;
  /** Shallow schema — validates ONLY this node's own fields, never its children. */
  schema: ZodType<any>;
}

/** type string -> registry entry */
export type ComponentRegistry = Record<string, RegistryEntry>;

/** Discriminated result returned by the validation helper. */
export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; issues: string[] };
