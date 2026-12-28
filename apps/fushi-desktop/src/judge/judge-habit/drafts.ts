import { Option, Record as Rec, Schema, pipe } from "effect";
import { Component, UiSchema } from "effect/ui";

import { VERDICTS } from "#/config/index.ts";

/** @hime5 fushi-desktop.drafts.draft */
const DraftSchema = Schema.Struct({
  verdict: Schema.Option(Schema.Literals(VERDICTS)),
  aim: Schema.Option(Schema.String),
  text: Schema.String,
});

type Draft = typeof DraftSchema.Type;

/** @hime5 fushi-desktop.drafts.drafts */
const DraftsSchema = Schema.Record(Schema.String, DraftSchema);

type DraftsByHabit = typeof DraftsSchema.Type;

/** @hime5 fushi-desktop.drafts.untouched */
const UNTOUCHED: Draft = { verdict: Option.none(), aim: Option.none(), text: "" };

export const draftOf = (drafts: DraftsByHabit, habit: string): Draft =>
  pipe(
    Rec.get(drafts, habit),
    Option.getOrElse(() => UNTOUCHED),
  );

const redrafted = (drafts: DraftsByHabit, habit: string, change: Partial<Draft>): DraftsByHabit =>
  Rec.set(drafts, habit, { ...draftOf(drafts, habit), ...change });

/**
 * @hime5 fushi-desktop.drafts.message
 * @stability experimental
 */
export const DraftsMessage = UiSchema.TaggedEnum({
  PickedVerdict: { habit: Schema.String, verdict: Schema.Literals(VERDICTS) },
  ChoseAim: { habit: Schema.String, aim: Schema.String },
  UpdatedText: { habit: Schema.String, text: Schema.String },
});

/**
 * @hime5 fushi-desktop.drafts.provider
 * @stability experimental
 */
export const Drafts = Component.define({
  name: "Drafts",
  model: DraftsSchema,
  message: DraftsMessage,
  shares: {
    value: ({ model }) => model,
    receives: ["PickedVerdict", "ChoseAim", "UpdatedText"],
  },
}).make({
  init: () => ({}),
  update: {
    PickedVerdict: ({ model }, { habit, verdict }) =>
      redrafted(model, habit, { verdict: Option.some(verdict) }),
    ChoseAim: ({ model }, { habit, aim }) => redrafted(model, habit, { aim: Option.some(aim) }),
    UpdatedText: ({ model }, { habit, text }) => redrafted(model, habit, { text }),
  },
});
