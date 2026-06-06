"use client";

/**
 * The recursive renderer — the core of the engine.
 *
 * `renderNode` is the per-node pipeline. For every node it performs, in order:
 *
 *   1. Shape guard   — is it an object with a string `type`?      -> InvalidComponentFallback
 *   2. Registry      — is `type` known?                           -> UnsupportedComponentFallback
 *   3. Validation    — does it pass its OWN shallow schema?       -> InvalidComponentFallback (+issues)
 *   4. Mount         — render inside a per-node ErrorBoundary, handing the
 *                      component a `renderChild` so containers can recurse.
 *
 * Every failure produces a fallback for *that node only*; siblings are
 * unaffected. Validation is shallow per node, so depth is handled by recursion,
 * not by one giant parse. A depth cap guards against pathological/cyclic config.
 */

import type { RawNode, RenderChild } from "../../types/config";
import { componentRegistry } from "../../registry/componentRegistry";
import { safeValidate } from "../../lib/validator";
import { ErrorBoundary } from "../shared/ErrorBoundary";
import {
  InvalidComponentFallback,
  RenderErrorFallback,
  UnsupportedComponentFallback,
} from "../shared/Fallbacks";

const MAX_DEPTH = 50;

export function renderNode(
  node: unknown,
  key: React.Key,
  depth = 0,
): React.ReactNode {
  if (depth > MAX_DEPTH) {
    return (
      <InvalidComponentFallback key={key} message="Maximum nesting depth exceeded." />
    );
  }

  // 1. Shape guard.
  if (!node || typeof node !== "object") {
    return (
      <InvalidComponentFallback key={key} message="Each component must be an object." />
    );
  }

  const type = (node as RawNode).type;
  if (typeof type !== "string" || type.length === 0) {
    return (
      <InvalidComponentFallback key={key} message="Component is missing a 'type' field." />
    );
  }

  // 2. Registry lookup.
  const entry = componentRegistry[type];
  if (!entry) {
    return <UnsupportedComponentFallback key={key} type={type} />;
  }

  // 3. Shallow validation against this component's own schema.
  const result = safeValidate(entry.schema, node);
  if (!result.ok) {
    return <InvalidComponentFallback key={key} type={type} issues={result.issues} />;
  }

  // 4. Mount inside a per-node boundary. `renderChild` lets containers recurse.
  const Component = entry.component;
  const renderChild: RenderChild = (child, childKey) =>
    renderNode(child, childKey, depth + 1);

  return (
    <ErrorBoundary key={key} fallback={<RenderErrorFallback type={type} />}>
      <Component {...result.data} renderChild={renderChild} />
    </ErrorBoundary>
  );
}
