import { Option, Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Component } from "effect/ui";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";

import { LABELS } from "#/config/index.ts";
import { SongSchema } from "#/library/index.ts";
import { ReadSong, bpmOf, readingSong } from "#/song/index.ts";
import type { SongView } from "#/song/index.ts";
import { RemoveButton } from "#/songs/remove-song/index.ts";
import { Fact, Failure, Subtitle, Title, STATELESS, UNCHANGING } from "#/ui/index.ts";

import { Timeline } from "./timeline.ts";

const SongFacts = <Msg>(html: Html.H<Msg>, view: SongView): readonly View.Content<Msg>[] => {
  const bars = Fact(html, `${view.bars.length} ${LABELS.bars}`);
  const bpm = Fact(html, `${Math.round(bpmOf(view))} ${LABELS.bpm}`);
  return [
    html.div.class("facts").children(bars, bpm),
    Subtitle(html, LABELS.timeline),
    Timeline(html, view),
  ];
};

const SongBody = <Msg>(
  html: Html.H<Msg>,
  view: Option.Option<Option.Option<SongView>>,
): readonly View.Content<Msg>[] =>
  Option.match(view, {
    onNone: () => [],
    onSome: Option.match({
      onNone: () => [Failure(html, LABELS.unreadable)],
      onSome: (found) => SongFacts(html, found),
    }),
  });

/** @stability experimental */
export const SongPage = Html.component({
  name: "SongPage",
  props: Schema.Struct({ song: SongSchema }),
  ...STATELESS,
  queries: { view: { query: ReadSong, args: ({ props }) => ({ id: props.song.id }) } },
})
  .make({
    ...UNCHANGING,
    view: (html) => {
      const { song } = html.props;
      return html.div
        .class("stack")
        .children(
          html.p.class("quiet", "small").children(song.file),
          Title(html, song.name),
          ...SongBody(html, AsyncResult.value(html.queries.view)),
          Subtitle(html, LABELS.import),
          RemoveButton(html, { props: { song } }),
        );
    },
  })
  .pipe(Component.provide(readingSong));
