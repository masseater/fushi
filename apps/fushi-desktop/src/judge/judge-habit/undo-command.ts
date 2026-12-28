import { Effect, Schema } from "effect";
import { Command } from "effect/ui";

import { LoadLibrary, changed, withoutJudgment } from "#/library/index.ts";

/** @stability experimental */
export class UndoJudgment extends Command.Service<UndoJudgment>()("fushi/UndoJudgment", {
  args: { style: Schema.String, habit: Schema.String },
  invalidates: () => [LoadLibrary],
}) {}

/**
 * @hime5 fushi-desktop.undo-command.undoing
 * @stability experimental
 */
export const undoing = UndoJudgment.toLayer((target) =>
  changed(withoutJudgment(target)).pipe(Effect.ignore),
);
