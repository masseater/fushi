import { Array as Arr, Option, pipe } from "effect";
import type { Component, Router, View } from "effect/ui";
import type { Html } from "effect/ui/html";

import type { Candidate } from "#/find-candidates/index.ts";
import { Decide, Judged } from "#/judge/judge-habit/index.ts";
import { aimsOf, judgmentOf } from "#/library/index.ts";
import type { Aim, Judgment, Library, Style } from "#/library/index.ts";

/**
 * @hime5 fushi-desktop.habit-verdict.services
 * @stability experimental
 */
export type VerdictServices = Component.Shared<"Drafts"> | Router.Push;

/** @hime5 fushi-desktop.habit-verdict.judged-habit */
export type JudgedHabit = Readonly<{
  library: Library;
  style: Style;
  candidate: Candidate;
  next: Option.Option<string>;
}>;

const aimOf = (library: Library, { aim }: Judgment): Option.Option<Aim> =>
  pipe(
    Option.fromNullishOr(aim),
    Option.flatMap((id) => Arr.findFirst(library.aims, (each) => each.id === id)),
  );

/** @stability experimental */
export const HabitVerdict = <Msg>(
  html: Html.H<Msg>,
  { library, style, candidate, next }: JudgedHabit,
): View.Content<Msg, VerdictServices> => {
  const { key: habit, subject, category } = candidate;
  const aims = aimsOf(library)({ style: style.id, category });
  return Option.match(judgmentOf(library)({ style: style.id, habit }), {
    onNone: (): View.Content<Msg, VerdictServices> =>
      Decide(html, {
        key: habit,
        props: { style: style.id, habit, subject, category, aims, next },
      }),
    onSome: (judgment): View.Content<Msg, VerdictServices> =>
      Judged(html, {
        key: habit,
        props: {
          style: style.id,
          habit,
          verdict: judgment.verdict,
          aim: aimOf(library, judgment),
          reason: judgment.reason ?? "",
        },
      }),
  });
};
