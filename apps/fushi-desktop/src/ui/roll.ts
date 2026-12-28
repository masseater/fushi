import { Array as Arr, Option, pipe } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import type { Snippet, SnippetNote } from "#/lib/index.ts";

import { HEIGHT, NOTE, WIDTH, frameOf } from "./frame.ts";
import type { Frame } from "./frame.ts";

/** @hime5 fushi-desktop.roll.gap */
const GAP = 0.4;

/** @hime5 fushi-desktop.roll.top */
const TOP = 0;

const NoteBar = <Msg>(html: Html.H<Msg>, note: SnippetNote, frame: Frame): View.Content<Msg> =>
  html.rect.class("bar").attrs({
    x: `${(note.start / frame.end) * WIDTH}`,
    y: `${((frame.low + frame.span - note.midi) / frame.span) * (HEIGHT - NOTE)}`,
    width: `${Math.max(GAP, (note.length / frame.end) * WIDTH - GAP)}`,
    height: `${NOTE}`,
  });

const Playhead = <Msg>(html: Html.H<Msg>, fraction: number): View.Content<Msg> =>
  html.line.class("playhead").attrs({
    x1: `${fraction * WIDTH}`,
    x2: `${fraction * WIDTH}`,
    y1: `${TOP}`,
    y2: `${HEIGHT}`,
    "vector-effect": "non-scaling-stroke",
  });

/** @stability experimental */
export const Roll = <Msg>(
  html: Html.H<Msg>,
  { snippet, fraction }: Readonly<{ snippet: Snippet; fraction: Option.Option<number> }>,
): View.Content<Msg> => {
  const frame = frameOf(snippet.notes);
  return html.svg
    .class("roll")
    .attrs({
      viewBox: `0 0 ${WIDTH} ${HEIGHT}`,
      preserveAspectRatio: "none",
      "aria-hidden": "true",
    })
    .children(
      ...pipe(
        snippet.notes,
        Arr.map((note) => NoteBar(html, note, frame)),
      ),
      pipe(
        fraction,
        Option.map((at) => Playhead(html, at)),
        Option.getOrNull,
      ),
    );
};
