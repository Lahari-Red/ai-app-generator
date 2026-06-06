/**
 * Page shell schema.
 *
 * Validates only the *outer* page wrapper: title, the top-level layout, and
 * that `components` is an array. The individual components inside are NOT
 * validated here — they're validated one at a time during the recursive render
 * walk so a single bad component can't fail the whole page parse.
 */

import { z } from "zod";
import { LAYOUT_KINDS } from "./componentSchema";

export const pageSchema = z.object({
  title: z.string().optional(),
  layout: z.enum(LAYOUT_KINDS).default("stack"),
  components: z.array(z.unknown()).default([]),
});

/** Top-level config is `{ page: {...} }` per the spec examples. */
export const rootSchema = z.object({
  page: pageSchema,
});

export type PageConfig = z.infer<typeof pageSchema>;
export type RootConfig = z.infer<typeof rootSchema>;
