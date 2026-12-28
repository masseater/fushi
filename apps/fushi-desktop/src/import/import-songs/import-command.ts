import { Array as Arr, DateTime, Effect, Layer, Schema, pipe } from "effect";
import { SecureRandom } from "effect/crypto";
import { Command } from "effect/ui";
import { HtmlFiles } from "effect/ui/html";

import { LoadLibrary, SongSchema, changed, withSongs } from "#/library/index.ts";
import type { LibraryFailure } from "#/library/index.ts";

import { UnreadableFile, songOf } from "./convert.ts";

/** @hime5 fushi-desktop.import-command.dropped */
export const DroppedSchema = Schema.Struct({
  style: Schema.String,
  files: Schema.Array(Schema.instanceOf(File)),
});

type Dropped = typeof DroppedSchema.Type;

/** @hime5 fushi-desktop.import-command.imported */
export const ImportedSchema = Schema.Struct({
  added: Schema.Array(SongSchema),
  failed: Schema.Array(UnreadableFile),
});

type Imported = typeof ImportedSchema.Type;

/** @stability experimental */
export class ImportSongs extends Command.Service<ImportSongs>()("fushi/ImportSongs", {
  args: DroppedSchema,
  success: ImportedSchema,
  mode: "queue",
  invalidates: () => [LoadLibrary],
}) {}

const unsaved =
  (files: Dropped["files"]) =>
  ({ message }: LibraryFailure): Imported => ({
    added: [],
    failed: pipe(
      files,
      Arr.map((file) => UnreadableFile.make({ file: file.name, message })),
    ),
  });

/**
 * @hime5 fushi-desktop.import-command.importing-songs
 * @stability experimental
 */
export const importingSongs = ImportSongs.toLayer(
  Effect.gen(function* build() {
    const random = yield* SecureRandom.SecureRandom;
    const read = Effect.fnUntraced(function* read(style: string, file: File) {
      const id = yield* random.uuidV4();
      const now = yield* DateTime.now;
      const bytes = yield* HtmlFiles.readAsBytes(file).pipe(
        Effect.mapError(({ message }) => UnreadableFile.make({ file: file.name, message })),
      );
      return yield* songOf({ id, style, imported: DateTime.formatIso(now) })({
        name: file.name,
        bytes,
      });
    });
    return Effect.fnUntraced(function* imported({ style, files }: Dropped) {
      const results = yield* Effect.forEach(files, (file) => Effect.result(read(style, file)), {
        concurrency: 1,
      });
      const added = Arr.getSuccesses(results);
      return yield* changed(withSongs(added)).pipe(
        Effect.as({ added, failed: Arr.getFailures(results) }),
        Effect.catch((error) => pipe(error, unsaved(files), Effect.succeed)),
      );
    });
  }),
).pipe(Layer.provide(SecureRandom.layerWebCrypto));
