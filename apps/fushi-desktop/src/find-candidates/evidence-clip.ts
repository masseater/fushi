import { Option, Schema, pipe } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Component, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";

import { LABELS } from "#/config/index.ts";
import { AppRoute, Player, PlayerMessage } from "#/lib/index.ts";
import type { Snippet } from "#/lib/index.ts";
import { ReadSong, readingSong, snippetAt } from "#/song/index.ts";
import type { SongView } from "#/song/index.ts";
import { PlayButton, Roll } from "#/ui/index.ts";

import { PlaceSchema } from "./candidates.ts";

/** @hime5 fushi-desktop.evidence-clip.props */
const PropsSchema = Schema.Struct({
  song: Schema.Struct({ id: Schema.String, style: Schema.String, name: Schema.String }),
  place: PlaceSchema,
});

type Props = typeof PropsSchema.Type;

/** @hime5 fushi-desktop.evidence-clip.message */
const ClipMessage = UiSchema.TaggedEnum({ ClickedPlay: {} });

const keyOf = ({ song, place }: Props): string =>
  `${song.id}:${place.bar}:${place.line}:${place.column}`;

const snippetIn = (
  result: AsyncResult.AsyncResult<Option.Option<SongView>, unknown>,
  bar: number,
): Option.Option<Snippet> =>
  pipe(AsyncResult.value(result), Option.flatten, Option.map(snippetAt(bar)));

/** @stability experimental */
export const EvidenceClip = Html.component({
  name: "EvidenceClip",
  props: PropsSchema,
  model: Schema.Struct({}),
  message: ClipMessage,
  reads: { now: Player },
  queries: { view: { query: ReadSong, args: ({ props }) => ({ id: props.song.id }) } },
})
  .make({
    init: () => ({}),
    update: {
      ClickedPlay: (step) =>
        snippetIn(step.queries.view, step.props.place.bar).pipe(
          Option.match({
            onNone: () => step.model,
            onSome: (snippet) =>
              step.send(Player, PlayerMessage.ToggledClip({ key: keyOf(step.props), snippet })),
          }),
        ),
    },
    view: (html) => {
      const { song, place } = html.props;
      const fraction = pipe(
        html.reads.now,
        Option.filter((now) => now.key === keyOf(html.props)),
        Option.map((now) => now.fraction),
      );
      const href = AppRoute.Song.href({ params: { style: song.style, song: song.id } });
      const caption = html.figcaption.children(
        html.a.class("link", "clip-song").attr("href", href).children(song.name),
        html.span.class("quiet", "digits").children(`${place.bar}${LABELS.space}${LABELS.bars}`),
        PlayButton(html, {
          playing: Option.isSome(fraction),
          onPress: ClipMessage.ClickedPlay(),
        }),
      );
      return snippetIn(html.queries.view, place.bar).pipe(
        Option.match({
          onNone: () => html.figure.attr("hidden", ""),
          onSome: (snippet) =>
            html.figure.class("clip").children(caption, Roll(html, { snippet, fraction })),
        }),
      );
    },
  })
  .pipe(Component.provide(readingSong));
