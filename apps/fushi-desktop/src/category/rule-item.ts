import { Array as Arr, Option, pipe } from "effect";
import type { Component, View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { LABELS } from "#/config/index.ts";
import { Evidence } from "#/find-candidates/index.ts";
import type { Candidate } from "#/find-candidates/index.ts";
import { AppRoute } from "#/lib/index.ts";
import type { Judgment, Song } from "#/library/index.ts";
import { VerdictChip } from "#/ui/index.ts";

/** @hime5 fushi-desktop.rule-item.seen */
export type Seen = Readonly<{ candidates: readonly Candidate[]; songs: readonly Song[] }>;

const timesOf = ({ songs, count }: Candidate): string =>
  pipe([String(songs), LABELS.songsWith, String(count), LABELS.times], Arr.join(LABELS.space));

/** @stability experimental */
export const RuleItem = <Msg>(
  html: Html.H<Msg>,
  { judgment, seen }: Readonly<{ judgment: Judgment; seen: Seen }>,
): View.Content<Msg, Component.Shared<"Player">> => {
  const { style, habit, verdict } = judgment;
  const candidate = Arr.findFirst(seen.candidates, (each) => each.key === habit);
  const href = AppRoute.Habit.href({ params: { style, habit } });
  return html.article.class("rule").children(
    html.h3.children(
      VerdictChip(html, verdict),
      html.a.class("link").attr("href", href).children(habit),
    ),
    ...pipe(
      candidate,
      Option.map((found) => [
        html.p.class("quiet", "small", "digits").children(timesOf(found)),
        Evidence(html, { candidate: found, songs: seen.songs }),
      ]),
      Option.getOrElse(() => []),
    ),
  );
};
