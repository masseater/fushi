import { Array as Arr, Effect, Layer, Option, Schema, pipe } from "effect";
import { Query } from "effect/ui";

import { LibraryFailureSchema, LoadLibrary, loadingLibrary } from "#/library/index.ts";
import type { Song } from "#/library/index.ts";

import { SongViewSchema, parsedSongOf, viewOf } from "./song-view.ts";
import type { SongView } from "./song-view.ts";

/** @stability experimental */
export class ReadSong extends Query.Service<ReadSong>()("fushi/ReadSong", {
  args: { id: Schema.String },
  success: Schema.Option(SongViewSchema),
  error: LibraryFailureSchema,
  staleTime: "Infinity",
}) {}

const viewIn = (song: Option.Option<Song>): Effect.Effect<Option.Option<SongView>> =>
  Option.match(song, {
    onNone: () => Effect.succeedNone,
    onSome: (found) => parsedSongOf(found).pipe(Effect.map(Option.map(viewOf))),
  });

/**
 * @hime5 fushi-desktop.read-song.reading-song
 * @stability experimental
 */
export const readingSong = ReadSong.toLayer(({ id }) =>
  LoadLibrary.get({}).pipe(
    Effect.flatMap(({ songs }) =>
      pipe(
        songs,
        Arr.findFirst((song) => song.id === id),
        viewIn,
      ),
    ),
  ),
).pipe(Layer.provideMerge(loadingLibrary));
