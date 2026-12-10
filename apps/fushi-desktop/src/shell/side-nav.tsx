import { Match } from "effect";
import type { ReactNode } from "react";

import { LABELS } from "#/config/index.ts";
import { JudgeNav } from "#/judge/index.ts";
import { hrefOf } from "#/lib/index.ts";
import type { Route } from "#/lib/index.ts";
import type { Library, Style } from "#/library/index.ts";
import { SongsNav } from "#/songs/index.ts";
import { NavLink } from "#/ui/index.ts";

import { HabitsNav } from "./habits-nav.tsx";

export const SideNav = ({
  library,
  current: style,
  route,
}: Readonly<{ library: Library; current: Style; route: Route }>): ReactNode =>
  Match.value(route).pipe(
    Match.discriminatorsExhaustive("page")({
      styles: () => <HabitsNav current={style.id} route={route} />,
      overview: () => <HabitsNav current={style.id} route={route} />,
      category: () => <HabitsNav current={style.id} route={route} />,
      judge: ({ habit }) => <JudgeNav library={library} current={style} habit={habit} />,
      songs: ({ song }) => <SongsNav library={library} current={style} song={song} />,
      import: () => (
        <NavLink href={hrefOf({ page: "import", style: style.id })} active>
          {LABELS.importSongs}
        </NavLink>
      ),
    }),
  );
