import { Array as Arr, pipe } from "effect";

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

export const frameOf = (notes: readonly SnippetNote[]): Frame => {
  const pitches = pipe(
    notes,
    Arr.map((note) => note.midi),
  );
  const low = Math.min(...pitches) - PADDING;
  const high = Math.max(...pitches) + PADDING;
  const ends = pipe(
    notes,
    Arr.map((note) => note.start + note.length),
  );
  return { low, span: high - low, end: Math.max(SHORTEST, ...ends) };
};
