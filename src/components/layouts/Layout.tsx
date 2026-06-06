/**
 * Layout container. This is itself a registered component, which is what makes
 * the renderer recursive: a `layout` node holds `children`, and the renderer
 * hands this component a `renderChild` function to render each child (which may
 * be another layout, to any depth).
 *
 * It only ever asks `renderChild` to handle its children — it never validates
 * or reaches into them itself.
 */

import type { LayoutProps } from "../../schemas/componentSchema";
import type { RenderChild } from "../../types/config";

const LAYOUT_CLASSES: Record<LayoutProps["layout"], string> = {
  // Responsive grid: 1 col on mobile, 2 on tablet, 3 on desktop.
  grid: "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3",
  flex: "flex flex-wrap gap-4",
  stack: "flex flex-col gap-4",
};

export function Layout({
  layout,
  children,
  renderChild,
}: LayoutProps & { renderChild?: RenderChild }) {
  if (children.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-400">
        Empty layout — no components to display.
      </div>
    );
  }

  return (
    <div className={LAYOUT_CLASSES[layout]}>
      {children.map((child, i) => renderChild?.(child, i))}
    </div>
  );
}
