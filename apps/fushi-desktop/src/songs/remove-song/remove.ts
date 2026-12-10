import { Effect, Option } from "effect";

import { navigate, runtime } from "#/lib/index.ts";
import { changed, withoutSong } from "#/library/index.ts";
import type { Song } from "#/library/index.ts";

/**
 * @hime5 fushi-desktop.remove.remove-atom
 * @internal
 */
export const removeAtom = runtime.fn((song: Song) =>
  changed(withoutSong(song.id)).pipe(
    Effect.tap(() =>
      Effect.sync(() => {
        navigate({ page: "songs", style: song.style, song: Option.none() });
      }),
    ),
  ),
);
