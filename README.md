# AI App Generator

A **metadata-driven application runtime**. It renders a complete UI — pages, layouts, cards, tables, forms, and dashboards — entirely from JSON configuration, and it is built to **never crash on bad input**. Unknown components, missing fields, invalid props, and malformed JSON all degrade gracefully into clear fallback UI.

Built for the Track A Frontend Engineer assignment.

---

## Tech Stack

- **Next.js 15** (App Router)
- **React 19** + **TypeScript** (strict)
- **TailwindCSS**
- **Zustand** — playground state
- **Zod** — runtime validation
- **React Hook Form** — dynamic forms
- **Monaco Editor** — JSON editing

---

## Quick Start

```bash
npm install
npm run dev      # http://localhost:3000
```

Build for production:

```bash
npm run build
npm start
```

Requires Node 18.18+ (Node 20 LTS recommended).

---

## Folder Structure

```
src/
  app/
    layout.tsx              # Root layout
    page.tsx                # Renders the Playground
    globals.css             # Tailwind directives
  components/
    dynamic/Renderer.tsx    # renderNode — recursive, fail-soft renderer
    layouts/Layout.tsx      # grid / flex / stack containers (recurse here)
    cards/Card.tsx
    tables/Table.tsx        # sorting, pagination, loading/empty/error
    forms/DynamicForm.tsx   # RHF + Zod, per-field validation
    dashboard/DashboardStats.tsx
    shared/
      ErrorBoundary.tsx     # one boundary per node
      Fallbacks.tsx         # Unsupported / Invalid / RenderError fallbacks
    playground/
      Playground.tsx        # split-screen editor + live preview
      JsonEditor.tsx        # Monaco wrapper
      ValidationPanel.tsx   # JSON + Zod diagnostics
      SampleSelector.tsx
  registry/
    componentRegistry.ts    # type -> { component, schema }
  schemas/
    pageSchema.ts           # page shell only
    componentSchema.ts      # shallow per-component schemas
  store/
    useAppStore.ts          # Zustand store
  hooks/
    useRenderer.tsx         # config -> rendered tree
  lib/
    validator.ts            # safeValidate (no-throw safeParse wrapper)
    validatePage.ts         # aggregated diagnostics for the panel
    sampleConfigs.ts        # the 4 built-in samples
  types/
    config.ts               # core types
```

---

## How It Works

**Component registry.** `componentRegistry` maps a config `type` string to both its React component and its Zod schema. Adding a component type is a one-line change; the renderer never needs editing.

**Recursive renderer.** `renderNode` walks the config tree. For each node it runs a fixed pipeline: shape guard → registry lookup → **shallow** `safeParse` → mount inside a per-node error boundary. Layout nodes receive a `renderChild` function and recurse, so layouts nest to any depth.

**Fail-soft validation.** Every node is validated *independently* against only its own shallow schema. The tree is **never** parsed in one shot, so one invalid node degrades to a fallback while its valid siblings render normally. The same pattern repeats inside `DynamicForm` for individual fields.

**Two-layer error handling.** Zod proactively handles *known-bad config* (rendered as inline fallbacks with precise messages). Per-node React error boundaries are the *backstop* for unexpected runtime throws — if validation is doing its job, they rarely fire.

**Playground.** The editor text flows through the Zustand store, which only swaps the rendered config when the text successfully `JSON.parse`s — so invalid JSON never blanks the preview. Structural (Zod) issues are aggregated into the validation panel while the page still renders.

### Config shape

```json
{
  "page": {
    "title": "Dashboard",
    "layout": "grid",
    "components": [
      { "type": "card", "title": "Total", "value": 1245 },
      { "type": "table", "title": "Recent", "columns": [], "rows": [] }
    ]
  }
}
```

Supported `type` values: `card`, `table`, `form`, `dashboard`, `layout`.

---

## Sample Configurations

Loadable from the dropdown in the header:

1. **Student Management Dashboard** — metrics + sortable, paginated table
2. **Employee Directory** — card grid + table
3. **Sales Dashboard** — metrics + nested layouts (layout inside layout)
4. **Event Registration Form** — every supported field type

---

## Deploy to Vercel

1. Push the project to a GitHub/GitLab/Bitbucket repo.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. Vercel auto-detects Next.js — no configuration needed. Framework preset: **Next.js**; build command `next build`; output handled automatically.
4. Click **Deploy**.

Or via CLI:

```bash
npm i -g vercel
vercel          # preview deployment
vercel --prod   # production deployment
```

No environment variables are required.

---

## Verification Checklist

- [ ] **Unknown components don't crash.** Add `{ "type": "superWidget" }` to `components` → renders "Component type 'superWidget' is not supported." and the rest of the page is unaffected.
- [ ] **Invalid fields don't crash.** In a form, add `{ "type": "superField", "name": "x" }` or a field with no `name` → that field shows an inline fallback while the other fields stay live and submittable.
- [ ] **Invalid component props don't crash.** Add `{ "type": "card", "value": {} }` → "Invalid card configuration" with the specific Zod issue; siblings render.
- [ ] **Deeply nested layouts render.** Load the **Sales Dashboard** sample (layout → table + nested layout → cards), or nest `layout` nodes further — depth is handled by recursion (guarded at 50 levels).
- [ ] **Error boundaries work.** Each node is wrapped in its own boundary; a runtime throw in one component shows "Something went wrong" for that node only, not a blank page.
- [ ] **JSON editor works.** Edit JSON on the left → preview updates live on the right. Type a syntax error → preview keeps the last valid render and the panel shows the parse error.
- [ ] **Validation panel works.** Valid config shows a green confirmation; structural issues show an aggregated, path-annotated list.
- [ ] **Responsive.** Editor/preview stack vertically on mobile and sit side-by-side on desktop; grids reflow 1 → 2 → 3/4 columns.
- [ ] **Type safety.** `npx tsc --noEmit` passes under `strict`.

---

## Notes

- `next-env.d.ts` is generated automatically on first `next dev` / `next build`.
- The two pure form helpers (`resolveField`, `buildFieldSchema`) are exported from `DynamicForm.tsx` for unit testing.
