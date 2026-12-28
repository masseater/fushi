import { Array as Arr, Option, pipe } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { CATEGORIES, LABELS } from "#/config/index.ts";
import { AppRoute } from "#/lib/index.ts";
import type { RouteValue } from "#/lib/index.ts";
import type { Style } from "#/library/index.ts";
import { NavHeading, NavLink, TabLink } from "#/ui/index.ts";

/**
 * @hime5 fushi-desktop.bars.at
 * @stability experimental
 */
export type At = Readonly<{ style: Style; route: RouteValue }>;

/** @stability experimental */
export const TopBar = <Msg>(html: Html.H<Msg>, style: Option.Option<Style>): View.Content<Msg> => {
  const home = AppRoute.Styles.href();
  return html.div.class("top-bar").children(
    html.a.class("brand").attr("href", home).children(LABELS.app),
    pipe(
      style,
      Option.map(({ name }) => html.a.class("current-style").attr("href", home).children(name)),
      Option.getOrNull,
    ),
  );
};

/** @stability experimental */
export const StyleTabs = <Msg>(html: Html.H<Msg>, { style, route }: At): View.Content<Msg> => {
  const params = { style: style.id };
  return html.nav.class("tabs").children(
    TabLink(html, {
      href: AppRoute.Overview.href({ params }),
      label: LABELS.habits,
      active: AppRoute.isAnyOf(["Overview", "Category"])(route),
    }),
    TabLink(html, {
      href: AppRoute.Judge.href({ params }),
      label: LABELS.judge,
      active: AppRoute.isAnyOf(["Judge", "Habit"])(route),
    }),
    TabLink(html, {
      href: AppRoute.Songs.href({ params }),
      label: LABELS.songs,
      active: AppRoute.isAnyOf(["Songs", "Song"])(route),
    }),
    TabLink(html, {
      href: AppRoute.Import.href({ params }),
      label: LABELS.import,
      active: AppRoute.guards.Import(route),
    }),
  );
};

/** @stability experimental */
export const HabitsNav = <Msg>(
  html: Html.H<Msg>,
  { style, route }: At,
): readonly View.Content<Msg>[] => [
  NavLink(html, {
    href: AppRoute.Overview.href({ params: { style: style.id } }),
    label: LABELS.overview,
    active: AppRoute.guards.Overview(route),
  }),
  NavHeading(html, LABELS.categories),
  ...pipe(
    CATEGORIES,
    Arr.map(({ id: category, name }) =>
      NavLink(html, {
        href: AppRoute.Category.href({ params: { style: style.id, category } }),
        label: name,
        active: AppRoute.guards.Category(route) && route.params.category === category,
      }),
    ),
  ),
];
