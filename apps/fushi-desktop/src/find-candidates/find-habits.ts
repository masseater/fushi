import { Array as Arr, Effect, Layer, Schema, pipe } from "effect";
import { Query } from "effect/ui";

import { LibraryFailureSchema, LoadLibrary, loadingLibrary, songsOf } from "#/library/index.ts";
import type { Library, Style } from "#/library/index.ts";

import { FoundSchema, foundIn } from "./candidates.ts";
import { UnfoundHabits } from "./unfound.ts";

/** @stability experimental */
export class FindHabits extends Query.Service<FindHabits>()("fushi/FindHabits", {
  args: { style: Schema.String, baseline: Schema.String, songs: Schema.Array(Schema.String) },
  success: FoundSchema,
  error: Schema.Union([LibraryFailureSchema, UnfoundHabits]),
  staleTime: "Infinity",
  idleTimeToLive: "Infinity",
}) {}

/**
 * @hime5 fushi-desktop.find-habits.finding-habits
 * @stability experimental
 */
export const findingHabits = FindHabits.toLayer(({ style, baseline }) =>
  LoadLibrary.get({}).pipe(
    Effect.flatMap((library) =>
      foundIn({ baseline, songs: songsOf(library)(style) }).pipe(
        Effect.mapError(({ message }) => UnfoundHabits.make({ message })),
      ),
    ),
  ),
).pipe(Layer.provideMerge(loadingLibrary));

/** @hime5 fushi-desktop.find-habits.searched */
type Searched = Readonly<{ library: Library; style: Style }>;

const searchOf = ({
  library,
  style,
}: Searched): Readonly<{ style: string; baseline: string; songs: readonly string[] }> => ({
  style: style.id,
  baseline: style.baseline,
  songs: pipe(
    songsOf(library)(style.id),
    Arr.map((song) => song.id),
  ),
});

/**
 * @hime5 fushi-desktop.find-habits.habits-found
 * @stability experimental
 */
export const habitsFound = {
  query: FindHabits,
  args: ({ props }: Readonly<{ props: Searched }>) => searchOf(props),
  dropPrevious: true,
} as const;
