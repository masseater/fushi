import { Schema } from "effect";
import { Command } from "effect/ui";

import { LibraryFailureSchema, LoadLibrary, changed, withoutSong } from "#/library/index.ts";

/** @stability experimental */
export class RemoveSong extends Command.Service<RemoveSong>()("fushi/RemoveSong", {
  args: { id: Schema.String },
  error: LibraryFailureSchema,
  invalidates: () => [LoadLibrary],
}) {}

/**
 * @hime5 fushi-desktop.remove-command.removing-song
 * @stability experimental
 */
export const removingSong = RemoveSong.toLayer(({ id }) => changed(withoutSong(id)));
