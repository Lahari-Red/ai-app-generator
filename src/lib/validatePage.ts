/**
 * collectConfigIssues — a pure "validate pass" over the config tree.
 *
 * The renderer surfaces problems as inline fallbacks; this gives the playground
 * an *aggregated* list for the validation panel without coupling rendering to
 * side effects. It walks the same shape the renderer does (shape -> registry ->
 * shallow safeParse, recursing into layout `children` and form `fields`) and
 * returns structured diagnostics with a path to each offending node.
 */

import { componentRegistry } from "../registry/componentRegistry";
import { rootSchema } from "../schemas/pageSchema";
import { FIELD_TYPES, fieldSchema } from "../schemas/componentSchema";
import { safeValidate } from "./validator";

export interface ConfigIssue {
  path: string;
  message: string;
}

export function collectConfigIssues(config: unknown): ConfigIssue[] {
  const issues: ConfigIssue[] = [];

  const root = safeValidate(rootSchema, config);
  if (!root.ok) {
    root.issues.forEach((message) => issues.push({ path: "page", message }));
    return issues; // shell is broken; deeper walking isn't meaningful
  }

  root.data.page.components.forEach((node, i) =>
    walkNode(node, `page.components[${i}]`, issues),
  );
  return issues;
}

function walkNode(node: unknown, path: string, issues: ConfigIssue[]): void {
  if (!node || typeof node !== "object") {
    issues.push({ path, message: "Component must be an object." });
    return;
  }

  const type = (node as { type?: unknown }).type;
  if (typeof type !== "string" || !type) {
    issues.push({ path, message: "Component is missing a 'type' field." });
    return;
  }

  const entry = componentRegistry[type];
  if (!entry) {
    issues.push({ path, message: `Unsupported component type '${type}'.` });
    return;
  }

  const result = safeValidate(entry.schema, node);
  if (!result.ok) {
    result.issues.forEach((message) =>
      issues.push({ path: `${path} (${type})`, message }),
    );
    return;
  }

  // Recurse the same way the components do.
  if (type === "layout") {
    const children = (result.data as { children: unknown[] }).children;
    children.forEach((child, i) =>
      walkNode(child, `${path}.children[${i}]`, issues),
    );
  } else if (type === "form") {
    const fields = (result.data as { fields: unknown[] }).fields;
    fields.forEach((field, i) =>
      walkField(field, `${path}.fields[${i}]`, issues),
    );
  }
}

function walkField(raw: unknown, path: string, issues: ConfigIssue[]): void {
  if (!raw || typeof raw !== "object") {
    issues.push({ path, message: "Field must be an object." });
    return;
  }
  const type = (raw as { type?: unknown }).type;
  if (typeof type === "string" && !(FIELD_TYPES as readonly string[]).includes(type)) {
    issues.push({ path, message: `Unsupported field type '${type}'.` });
    return;
  }
  const result = safeValidate(fieldSchema, raw);
  if (!result.ok) {
    result.issues.forEach((message) => issues.push({ path, message }));
  }
}
