import { Array as Arr, Option, pipe } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Component } from "effect/ui";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";

import { LABELS } from "#/config/index.ts";
import { findingHabits } from "#/find-candidates/index.ts";
import type { Candidate } from "#/find-candidates/index.ts";
import { AppRoute } from "#/lib/index.ts";
import { NavHeading, NavLink, UNCHANGING } from "#/ui/index.ts";

import { HABIT_AT } from "./habit-at.ts";
import { shownOf, splitOf } from "./pending.ts";

/** @hime5 fushi-desktop.judge-nav.listed */
type Listed = Readonly<{ style: string; shown: Option.Option<Candidate> }>;

const HabitLinks =
  <Msg>(html: Html.H<Msg>, { style, shown }: Listed) =>
  (candidates: readonly Candidate[]): readonly View.Content<Msg>[] =>
    pipe(
      candidates,
      Arr.map(({ key: habit }) =>
        NavLink(html, {
          href: AppRoute.Habit.href({ params: { style, habit } }),
          label: habit,
          active: Option.exists(shown, ({ key }) => key === habit),
        }),
      ),
    );

/** @stability experimental */
export const JudgeNav = Html.component({
  name: "JudgeNav",
  ...HABIT_AT,
})
  .make({
    ...UNCHANGING,
    view: (html) => {
      const { library, style, habit } = html.props;
      return pipe(
        AsyncResult.value(html.queries.found),
        Option.map(({ list }) => {
          const split = splitOf({ library, style })(list);
          const links = HabitLinks(html, { style: style.id, shown: shownOf(split)(habit) });
          return html.div.children(
            NavHeading(html, `${LABELS.pending}${LABELS.space}${split.pending.length}`),
            ...links(split.pending),
            Arr.isReadonlyArrayNonEmpty(split.judged) && NavHeading(html, LABELS.judged),
            ...links(split.judged),
          );
        }),
        Option.getOrElse(() => html.div),
      );
    },
  })
  .pipe(Component.provide(findingHabits));
