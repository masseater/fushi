import { Array as Arr, Number as Num, pipe } from "effect";

import type { SnippetNote } from "#/lib/index.ts";

/** @hime5 fushi-desktop.frame.width */
export const WIDTH = 100;

/** @hime5 fushi-desktop.frame.height */
export const HEIGHT = 40;

/** @hime5 fushi-desktop.frame.note */
export const NOTE = 3;

/** @hime5 fushi-desktop.frame.padding */
const PADDING = 2;

/** @hime5 fushi-desktop.frame.shortest */
const SHORTEST = 1;

/** @hime5 fushi-desktop.frame.frame */
export type Frame = Readonly<{ low: number; span: number; end: number }>;

/** @hime5 fushi-desktop.frame.empty */
const EMPTY: Frame = { low: -PADDING, span: PADDING + PADDING, end: SHORTEST };

const frameOfSome = (notes: Arr.NonEmptyReadonlyArray<SnippetNote>): Frame => {
  const pitches = pipe(
    notes,
    Arr.map((note) => note.midi),
  );
  const low = Arr.min(pitches, Num.Order) - PADDING;
  const high = Arr.max(pitches, Num.Order) + PADDING;
  const end = pipe(
    notes,
    Arr.map((note) => note.start + note.length),
    Arr.prepend(SHORTEST),
    Arr.max(Num.Order),
  );
  return { low, span: high - low, end };
};

export const frameOf = (notes: readonly SnippetNote[]): Frame =>
  pipe(notes, Arr.match({ onEmpty: () => EMPTY, onNonEmpty: frameOfSome }));
