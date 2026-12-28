import type { Html } from "effect/ui/html";

import { LABELS } from "#/config/index.ts";
import { JudgeNav } from "#/judge/index.ts";
import { AppRoute, habitAt, songAt } from "#/lib/index.ts";
import { SongsNav } from "#/songs/index.ts";
import { NavLink } from "#/ui/index.ts";

import { HabitsNav } from "./bars.ts";
import type { Drawn, Viewed } from "./viewed.ts";

/** @stability experimental */
export const SideNav = <Msg>(
  html: Html.H<Msg>,
  { library, style, route }: Viewed,
): readonly Drawn<Msg>[] => {
  const habits = (): readonly Drawn<Msg>[] => HabitsNav(html, { style, route });
  const judge = (): readonly Drawn<Msg>[] => [
    JudgeNav(html, { key: style.id, props: { library, style, habit: habitAt(route) } }),
  ];
  const songs = (): readonly Drawn<Msg>[] =>
    SongsNav(html, { library, style, song: songAt(route) });
  return AppRoute.match(route, {
    Styles: habits,
    Unknown: habits,
    Overview: habits,
    Category: habits,
    Judge: judge,
    Habit: judge,
    Songs: songs,
    Song: songs,
    Import: ({ params }): readonly Drawn<Msg>[] => [
      NavLink(html, {
        href: AppRoute.Import.href({ params }),
        label: LABELS.importSongs,
        active: true,
      }),
    ],
  });
};
