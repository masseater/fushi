import { Match, Option } from "effect";
import type { ReactNode } from "react";

import { LABELS } from "#/config/index.ts";
import { shownOf } from "#/judge/pending.ts";
import { useJudging } from "#/judge/use-split.ts";
import type { Judging } from "#/judge/use-split.ts";
import type { Loaded } from "#/lib/index.ts";
import type { Library, Style } from "#/library/index.ts";
import { Failure } from "#/ui/index.ts";

import { HabitView } from "./habit-view.tsx";
import { JudgeMessage } from "./judge-message.tsx";

/** @hime5 fushi-desktop.judge-page.shown */
type Shown = Readonly<{ library: Library; style: Style; habit: Option.Option<string> }>;

const judgingView =
  ({ library, style, habit }: Shown) =>
  (judging: Judging): ReactNode =>
    habit.pipe(
      shownOf(judging.split),
      Option.match({
        onNone: () => (
          <JudgeMessage>
            <p className="text-muted-foreground text-sm">{LABELS.noHabits}</p>
          </JudgeMessage>
        ),
        onSome: (candidate) => (
          <HabitView
            key={candidate.key}
            library={library}
            current={style}
            judging={judging}
            candidate={candidate}
          />
        ),
      }),
    );

const viewOf = (shown: Shown): ((loaded: Loaded<Judging>) => ReactNode) =>
  Match.type<Loaded<Judging>>().pipe(
    Match.discriminatorsExhaustive("status")({
      loading: (): ReactNode => (
        <JudgeMessage>
          <p className="text-muted-foreground text-sm">{LABELS.finding}</p>
        </JudgeMessage>
      ),
      failed: ({ message }): ReactNode => (
        <JudgeMessage>
          <Failure>{message}</Failure>
        </JudgeMessage>
      ),
      ready: ({ value }): ReactNode => judgingView(shown)(value),
    }),
  );

export const JudgePage = ({
  library,
  current: style,
  habit,
}: Readonly<{ library: Library; current: Style; habit: Option.Option<string> }>): ReactNode =>
  viewOf({ library, style, habit })(useJudging({ library, style }));
