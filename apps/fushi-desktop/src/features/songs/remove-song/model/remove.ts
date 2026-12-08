import { Effect, Option } from "effect";

import { navigate, runtime } from "#/shared/lib/index.ts";
import { changed, withoutSong } from "#/shared/library/index.ts";
import type { Song } from "#/shared/library/index.ts";

/** @internal */
export const removeAtom = runtime.fn((song: Song) =>
  changed(withoutSong(song.id)).pipe(
    Effect.tap(() =>
      Effect.sync(() => {
        navigate({ page: "songs", style: song.style, song: Option.none() });
      }),
    ),
  ),
);
