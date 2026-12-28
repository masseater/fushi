import { Effect, Schema } from "effect";
import { Command } from "effect/ui";

import { LoadLibrary, changed, withBaseline } from "#/library/index.ts";

/** @stability experimental */
export class ChooseBaseline extends Command.Service<ChooseBaseline>()("fushi/ChooseBaseline", {
  args: { style: Schema.String, baseline: Schema.String },
  invalidates: () => [LoadLibrary],
}) {}

/**
 * @hime5 fushi-desktop.choose-command.choosing-baseline
 * @stability experimental
 */
export const choosingBaseline = ChooseBaseline.toLayer((target) =>
  changed(withBaseline(target)).pipe(Effect.ignore),
);
