import { Cause, Option, pipe } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Component } from "effect/ui";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";

import { LABELS } from "#/config/index.ts";
import { findingHabits } from "#/find-candidates/index.ts";
import { Failure, Title, UNCHANGING } from "#/ui/index.ts";

import { HABIT_AT } from "./habit-at.ts";
import { HabitView } from "./habit-view.ts";
import { nextOf, shownOf, splitOf } from "./pending.ts";

const Told = <Msg>(html: Html.H<Msg>, content: View.Content<Msg>): View.Content<Msg> =>
  html.div.class("stack").children(Title(html, LABELS.judge), content);

const Note = <Msg>(html: Html.H<Msg>, text: string): View.Content<Msg> =>
  Told(html, html.p.class("quiet", "body").children(text));

/** @stability experimental */
export const JudgePage = Html.component({
  name: "JudgePage",
  ...HABIT_AT,
})
  .make({
    ...UNCHANGING,
    view: (html) => {
      const { library, style, habit } = html.props;
      return AsyncResult.match(html.queries.found, {
        onInitial: () => Note(html, LABELS.finding),
        onFailure: ({ cause }) => Told(html, Failure(html, Cause.pretty(cause))),
        onSuccess: ({ value: { baseline, list } }) => {
          const split = splitOf({ library, style })(list);
          return pipe(
            habit,
            shownOf(split),
            Option.match({
              onNone: () => Note(html, LABELS.noHabits),
              onSome: (candidate) => {
                const next = nextOf(split)(candidate.key);
                return HabitView(html, { judged: { library, style, candidate, next }, baseline });
              },
            }),
          );
        },
      });
    },
  })
  .pipe(Component.provide(findingHabits));
