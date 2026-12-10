import { Array as Arr, Match, Option, pipe } from "effect";
import type { ReactNode } from "react";

import { CategoryPage } from "#/category/index.ts";
import { CATEGORIES } from "#/config/index.ts";
import { ImportPage } from "#/import/index.ts";
import { JudgePage } from "#/judge/index.ts";
import type { Route } from "#/lib/index.ts";
import type { Library, Style } from "#/library/index.ts";
import { OverviewPage } from "#/overview/index.ts";
import { SongsPage } from "#/songs/index.ts";

export const StylePage = ({
  library,
  current: style,
  route,
  baselines,
}: Readonly<{
  library: Library;
  current: Style;
  route: Route;
  baselines: readonly string[];
}>): ReactNode => {
  const overview = (): ReactNode => (
    <OverviewPage library={library} current={style} baselines={baselines} />
  );
  return Match.value(route).pipe(
    Match.discriminatorsExhaustive("page")({
      styles: overview,
      overview,
      category: ({ category }) =>
        pipe(
          Arr.findFirst(CATEGORIES, (each) => each.id === category),
          Option.match({
            onNone: overview,
            onSome: (found) => <CategoryPage library={library} current={style} category={found} />,
          }),
        ),
      judge: ({ habit }) => <JudgePage library={library} current={style} habit={habit} />,
      songs: ({ song }) => <SongsPage library={library} current={style} song={song} />,
      import: () => <ImportPage current={style} />,
    }),
  );
};
