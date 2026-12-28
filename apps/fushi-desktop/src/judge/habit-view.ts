import { Option, pipe } from "effect";
import type { Component, View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { LABELS } from "#/config/index.ts";
import { Evidence } from "#/find-candidates/index.ts";
import type { Candidate, Shares } from "#/find-candidates/index.ts";
import { songsOf } from "#/library/index.ts";
import { Fact, Subtitle, Title } from "#/ui/index.ts";

import { HabitVerdict } from "./habit-verdict.ts";
import type { JudgedHabit, VerdictServices } from "./habit-verdict.ts";

/** @hime5 fushi-desktop.habit-view.percent */
const PERCENT = 100;

const percent = (share: number): string => `${Math.round(share * PERCENT)}%`;

const ShareFacts = <Msg>(html: Html.H<Msg>, shares: Shares): readonly View.Content<Msg>[] => [
  Fact(html, `${LABELS.inSongs} ${percent(shares.share)}`),
  Fact(html, `${LABELS.inBaseline} ${percent(shares.baselineShare)}`),
];

const HabitFacts = <Msg>(
  html: Html.H<Msg>,
  { candidate, songs }: Readonly<{ candidate: Candidate; songs: number }>,
): View.Content<Msg> =>
  html.div.class("facts").children(
    Fact(html, `${candidate.songs}${LABELS.separator}${songs} ${LABELS.songs}`),
    Fact(html, `${candidate.count} ${LABELS.times}`),
    ...pipe(
      candidate.shares,
      Option.map((shares) => ShareFacts(html, shares)),
      Option.getOrElse(() => []),
    ),
  );

/** @stability experimental */
export const HabitView = <Msg>(
  html: Html.H<Msg>,
  { judged, baseline }: Readonly<{ judged: JudgedHabit; baseline: string }>,
): View.Content<Msg, Component.Shared<"Player"> | VerdictServices> => {
  const { library, style, candidate } = judged;
  const songs = songsOf(library)(style.id);
  return html.div
    .class("stack")
    .children(
      Option.isSome(candidate.shares) &&
        html.p.class("quiet", "small").children(`${LABELS.harmonyAgainst} ${baseline}`),
      Title(html, candidate.key),
      HabitFacts(html, { candidate, songs: songs.length }),
      Subtitle(html, LABELS.where),
      Evidence(html, { candidate, songs }),
      Subtitle(html, LABELS.judge),
      HabitVerdict(html, judged),
    );
};
