import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";

/**
 * @hime5 fushi-desktop.style-name.message
 * @stability experimental
 */
export const StyleNameMessage = UiSchema.TaggedEnum({ UpdatedName: { name: Schema.String } });

/**
 * @hime5 fushi-desktop.style-name.style-name
 * @stability experimental
 */
export const StyleName = Component.define({
  name: "StyleName",
  model: Schema.Struct({ name: Schema.String }),
  message: StyleNameMessage,
  shares: { value: ({ model }) => model.name, receives: ["UpdatedName"] },
}).make({
  init: () => ({ name: "" }),
  update: { UpdatedName: (step, { name }) => step.evolve({ name }) },
});
