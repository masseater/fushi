import { Array as Arr, pipe } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import { CircleAlert, FileMusic } from "lucide";

import { LABELS } from "#/config/index.ts";
import { AppRoute } from "#/lib/index.ts";
import type { Song } from "#/library/index.ts";
import { Icon } from "#/ui/index.ts";

import type { UnreadableFile } from "./convert.ts";
import { OutcomeSchema } from "./imports.ts";

/** @hime5 fushi-desktop.import-results.one */
const ONE = 1;

const AddedSong = <Msg>(html: Html.H<Msg>, { id, style, name }: Song): View.Content<Msg> =>
  html.li.class("added").children(
    Icon(html, FileMusic),
    html.a
      .class("link")
      .attr("href", AppRoute.Song.href({ params: { style, song: id } }))
      .children(name),
  );

const FailedFile = <Msg>(html: Html.H<Msg>, { file, message }: UnreadableFile): View.Content<Msg> =>
  html.li
    .class("failed")
    .children(
      Icon(html, CircleAlert),
      html.span.children(html.span.children(file), html.span.children(message)),
    );

/** @stability experimental */
export const ImportResults = <Msg>(
  html: Html.H<Msg>,
  { style, outcome }: Readonly<{ style: string; outcome: typeof OutcomeSchema.Type }>,
): readonly View.Content<Msg>[] =>
  OutcomeSchema.match(outcome, {
    Idle: () => [],
    Reading: ({ files }) => [html.p.class("quiet", "body").children(`${files} ${LABELS.reading}`)],
    Done: ({ added, failed }) => [
      html.ul.class("imported").children(
        ...pipe(
          added,
          Arr.map((song) => AddedSong(html, song)),
        ),
        ...pipe(
          failed,
          Arr.map((failure) => FailedFile(html, failure)),
        ),
      ),
      ...pipe(
        Arr.take(added, ONE),
        Arr.map(() =>
          html.a
            .class("button", "button-primary", "button-large")
            .attr("href", AppRoute.Judge.href({ params: { style } }))
            .children(LABELS.judgeHabits),
        ),
      ),
    ],
  });
