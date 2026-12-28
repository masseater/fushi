import { Array as Arr, Effect, Layer, Option, Schema, pipe } from "effect";
import { SecureRandom } from "effect/crypto";
import { Command } from "effect/ui";

import { BACH, LibraryFailureSchema, LoadLibrary, changed, withStyle } from "#/library/index.ts";

/** @hime5 fushi-desktop.add-command.all */
const ALL = "all";

const baselineOf = (baselines: readonly string[]): string =>
  pipe(
    Arr.findFirst(baselines, (name) => name === ALL),
    Option.getOrElse(() => BACH),
  );

/** @stability experimental */
export class AddStyle extends Command.Service<AddStyle>()("fushi/AddStyle", {
  args: { name: Schema.String, baselines: Schema.Array(Schema.String) },
  success: Schema.String,
  error: LibraryFailureSchema,
  invalidates: () => [LoadLibrary],
}) {}

/**
 * @hime5 fushi-desktop.add-command.adding-style
 * @stability experimental
 */
export const addingStyle = AddStyle.toLayer(
  Effect.gen(function* build() {
    const random = yield* SecureRandom.SecureRandom;
    return Effect.fnUntraced(function* add({ name, baselines }) {
      const id = yield* random.uuidV4();
      yield* changed(withStyle({ id, name, baseline: baselineOf(baselines) }));
      return id;
    });
  }),
).pipe(Layer.provide(SecureRandom.layerWebCrypto));
