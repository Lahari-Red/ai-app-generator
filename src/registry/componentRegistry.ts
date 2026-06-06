/**
 * Component registry.
 *
 * The single source of truth that maps a config `type` string to (a) the React
 * component that renders it and (b) the schema that validates it. Co-locating
 * the two means the renderer never has to guess which validator to use — it
 * looks up one entry and gets both. Registering a new component type is a
 * one-line change here; the renderer needs no edits.
 */

import type { ComponentRegistry } from "../types/config";

import { Card } from "../components/cards/Card";
import { Table } from "../components/tables/Table";
import { DynamicForm } from "../components/forms/DynamicForm";
import { DashboardStats } from "../components/dashboard/DashboardStats";
import { Layout } from "../components/layouts/Layout";

import {
  cardSchema,
  tableSchema,
  formSchema,
  dashboardSchema,
  layoutSchema,
} from "../schemas/componentSchema";

export const componentRegistry: ComponentRegistry = {
  card: { component: Card, schema: cardSchema },
  table: { component: Table, schema: tableSchema },
  form: { component: DynamicForm, schema: formSchema },
  dashboard: { component: DashboardStats, schema: dashboardSchema },
  layout: { component: Layout, schema: layoutSchema },
};
