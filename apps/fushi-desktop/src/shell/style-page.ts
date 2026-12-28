import { Option, pipe } from "effect";
import type { Html } from "effect/ui/html";

import { CategoryPage } from "#/category/index.ts";
import { categoryOf } from "#/config/index.ts";
import { ImportPage } from "#/import/index.ts";
import { JudgePage } from "#/judge/index.ts";
import { AppRoute, habitAt, songAt } from "#/lib/index.ts";
import { OverviewPage } from "#/overview/index.ts";
import { SongsPage } from "#/songs/index.ts";

import type { Drawn, Viewed } from "./viewed.ts";

/** @stability experimental */
export const StylePage = <Msg>(
  html: Html.H<Msg>,
  { library, style, route, baselines }: Viewed,
): Drawn<Msg> => {
  const { id: key } = style;
  const overview = (): Drawn<Msg> =>
    OverviewPage(html, { key, props: { library, style, baselines } });
  const judge = (): Drawn<Msg> =>
    JudgePage(html, { key, props: { library, style, habit: habitAt(route) } });
  const songs = (): Drawn<Msg> => SongsPage(html, { library, style, song: songAt(route) });
  return AppRoute.match(route, {
    Styles: overview,
    Unknown: overview,
    Overview: overview,
    Category: ({ params }) =>
      pipe(
        categoryOf(params.category),
        Option.match({
          onNone: overview,
          onSome: (category): Drawn<Msg> =>
            CategoryPage(html, { key, props: { library, style, category } }),
        }),
      ),
    Judge: judge,
    Habit: judge,
    Songs: songs,
    Song: songs,
    Import: (): Drawn<Msg> => ImportPage(html, { key, props: { style: key } }),
  });
};
