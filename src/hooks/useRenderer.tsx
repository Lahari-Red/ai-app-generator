"use client";

/**
 * useRenderer — turns a raw config object into a rendered React tree.
 *
 * It validates only the page *shell* (title + top-level layout + that
 * `components` is an array). If the shell itself is broken, it returns a single
 * top-level fallback. Otherwise it wraps the top-level components in their page
 * layout and lets `renderNode` validate/render each one independently — so
 * individual bad components surface as inline fallbacks, never as a crash.
 *
 * Returns `title` (for a header), the rendered `content`, and `shellIssues`
 * (page-level validation problems) so the UI can show a warning banner.
 */

import { useMemo } from "react";
import { rootSchema } from "../schemas/pageSchema";
import { safeValidate } from "../lib/validator";
import { renderNode } from "../components/dynamic/Renderer";
import { Layout } from "../components/layouts/Layout";
import { InvalidComponentFallback } from "../components/shared/Fallbacks";

export function useRenderer(config: unknown) {
  return useMemo(() => {
    const result = safeValidate(rootSchema, config);

    if (!result.ok) {
      return {
        title: undefined as string | undefined,
        shellIssues: result.issues,
        content: (
          <InvalidComponentFallback
            message="The page configuration is invalid."
            issues={result.issues}
          />
        ),
      };
    }

    const { title, layout, components } = result.data.page;

    const content = (
      <Layout
        type="layout"
        layout={layout}
        children={components}
        renderChild={(child, key) => renderNode(child, key)}
      />
    );

    return { title, shellIssues: [] as string[], content };
  }, [config]);
}
