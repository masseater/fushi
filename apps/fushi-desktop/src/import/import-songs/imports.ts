import { Option, Record as Rec, Schema, pipe } from "effect";
import { Command, Component, UiSchema } from "effect/ui";

import { DroppedSchema, ImportSongs, ImportedSchema } from "./import-command.ts";

/**
 * @hime5 fushi-desktop.imports.outcome
 * @stability experimental
 */
export const OutcomeSchema = UiSchema.TaggedEnum({
  Idle: {},
  Reading: { files: Schema.Int },
  Done: ImportedSchema.fields,
});

type Outcome = typeof OutcomeSchema.Type;

/** @hime5 fushi-desktop.imports.outcomes */
const OutcomesSchema = Schema.Record(Schema.String, OutcomeSchema);

type Outcomes = typeof OutcomesSchema.Type;

/** @stability experimental */
export const outcomeOf = (outcomes: Outcomes, style: string): Outcome =>
  pipe(
    Rec.get(outcomes, style),
    Option.getOrElse(() => OutcomeSchema.Idle()),
  );

/**
 * @hime5 fushi-desktop.imports.message
 * @stability experimental
 */
export const ImportsMessage = UiSchema.TaggedEnum({
  DroppedFiles: DroppedSchema.fields,
  CompletedImportSongs: { style: Schema.String, ...ImportedSchema.fields },
});

/**
 * @hime5 fushi-desktop.imports.imports
 * @stability experimental
 */
export const Imports = Component.define({
  name: "Imports",
  model: OutcomesSchema,
  message: ImportsMessage,
  shares: { value: ({ model }) => model, receives: ["DroppedFiles"] },
}).make({
  init: () => ({}),
  update: {
    DroppedFiles: (step, { style, files }) =>
      step
        .set(Rec.set(step.model, style, OutcomeSchema.Reading({ files: files.length })))
        .run(
          ImportSongs.make({ style, files }).pipe(
            Command.map((imported) => ImportsMessage.CompletedImportSongs({ style, ...imported })),
          ),
        ),
    CompletedImportSongs: ({ model }, { style, added, failed }) =>
      Rec.set(model, style, OutcomeSchema.Done({ added, failed })),
  },
});
