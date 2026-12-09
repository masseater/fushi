import { Match, Option } from "effect";

import { LABELS } from "#/config/index.ts";
import type { Route } from "#/lib/index.ts";

/** @hime5 fushi-desktop.tabs.tab */
export const TAB = {
  habits: "habits",
  judge: "judge",
  songs: "songs",
  import: "import",
} as const;

export type Tab = (typeof TAB)[keyof typeof TAB];

export const TABS: readonly (readonly [Tab, string])[] = [
  [TAB.habits, LABELS.habits],
  [TAB.judge, LABELS.judge],
  [TAB.songs, LABELS.songs],
  [TAB.import, LABELS.import],
];

export const tabOf = (route: Route): Tab =>
  Match.value(route).pipe(
    Match.discriminatorsExhaustive("page")({
      styles: (): Tab => TAB.habits,
      overview: (): Tab => TAB.habits,
      category: (): Tab => TAB.habits,
      judge: (): Tab => TAB.judge,
      songs: (): Tab => TAB.songs,
      import: (): Tab => TAB.import,
    }),
  );

const TAB_ROUTES: Readonly<Record<Tab, (style: string) => Route>> = {
  habits: (style) => ({ page: "overview", style }),
  judge: (style) => ({ page: "judge", style, habit: Option.none() }),
  songs: (style) => ({ page: "songs", style, song: Option.none() }),
  import: (style) => ({ page: "import", style }),
};

export const tabRoute = (tab: Tab): ((style: string) => Route) => TAB_ROUTES[tab];
