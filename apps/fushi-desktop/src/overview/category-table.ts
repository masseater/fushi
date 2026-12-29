import { Array as Arr, pipe } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { CATEGORIES, LABELS } from "#/config/index.ts";
import type { Category } from "#/config/index.ts";
import { AppRoute } from "#/lib/index.ts";
import { countsOf } from "#/library/index.ts";
import type { Library } from "#/library/index.ts";

/** @hime5 fushi-desktop.category-table.counted */
type Counted = Readonly<{ library: Library; style: string }>;

const Count = <Msg>(html: Html.H<Msg>, count: number): View.Content<Msg> =>
  html.td.class("count").children(String(count));

const CategoryRow =
  <Msg>(html: Html.H<Msg>, { library, style }: Counted) =>
  ({ id: category, name, views }: Category): View.Content<Msg> => {
    const { aims, rules, suggestions } = countsOf(library)({ style, category });
    const href = AppRoute.Category.href({ params: { style, category } });
    return html.tr
      .class("category-row")
      .children(
        html.td.class("category").children(html.a.attr("href", href).children(name)),
        html.td.class("quiet").children(Arr.join(views, LABELS.comma)),
        Count(html, aims),
        Count(html, rules),
        Count(html, suggestions),
      );
  };

/** @stability experimental */
export const CategoryTable = <Msg>(html: Html.H<Msg>, counted: Counted): View.Content<Msg> => {
  const drawn = CategoryRow(html, counted);
  const rows = pipe(CATEGORIES, Arr.map(drawn));
  const heads = html.tr.children(
    html.th.children(LABELS.categories),
    html.th.children(LABELS.views),
    html.th.class("count").children(LABELS.aims),
    html.th.class("count").children(LABELS.rules),
    html.th.class("count").children(LABELS.suggestions),
  );
  return html.table
    .class("categories")
    .children(html.thead.children(heads), html.tbody.children(rows));
};
