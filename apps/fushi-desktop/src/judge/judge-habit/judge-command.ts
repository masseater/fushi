import { subjectSchema } from "@r_masseater/fumx-rules/habits";
import { Effect, Layer, Schema } from "effect";
import { SecureRandom } from "effect/crypto";
import { Command } from "effect/ui";

import { VERDICT, VERDICTS } from "#/config/index.ts";
import {
  LibraryFailureSchema,
  LoadLibrary,
  changed,
  withAim,
  withJudgment,
} from "#/library/index.ts";
import type { Change, LibraryFailure } from "#/library/index.ts";

/** @hime5 fushi-desktop.judge-command.new-aim */
export const NEW_AIM = "";

/** @hime5 fushi-desktop.judge-command.decision */
export const DecisionSchema = Schema.Struct({
  style: Schema.String,
  habit: Schema.String,
  subject: subjectSchema(),
  category: Schema.String,
  verdict: Schema.Literals(VERDICTS),
  aim: Schema.String,
  text: Schema.String,
});

type Decision = typeof DecisionSchema.Type;

const changeOf = (
  { style, habit, subject, category, verdict, aim, text }: Decision,
  id: string,
): Change => {
  const judged = { style, habit, subject, verdict };
  if (verdict === VERDICT.reject) {
    return withJudgment({ ...judged, reason: text });
  }
  if (aim === NEW_AIM) {
    const intoAim = withJudgment({ ...judged, aim: id });
    const addAim = withAim({ id, style, category, name: text });
    return (library) => intoAim(addAim(library));
  }
  return withJudgment({ ...judged, aim });
};

/** @stability experimental */
export class JudgeHabit extends Command.Service<JudgeHabit>()("fushi/JudgeHabit", {
  args: DecisionSchema,
  error: LibraryFailureSchema,
  invalidates: () => [LoadLibrary],
}) {}

/**
 * @hime5 fushi-desktop.judge-command.judging
 * @stability experimental
 */
export const judging = JudgeHabit.toLayer(
  Effect.gen(function* build() {
    const random = yield* SecureRandom.SecureRandom;
    return (decision: Decision): Effect.Effect<void, LibraryFailure> =>
      random.uuidV4().pipe(Effect.flatMap((id) => changed(changeOf(decision, id))));
  }),
).pipe(Layer.provide(SecureRandom.layerWebCrypto));
