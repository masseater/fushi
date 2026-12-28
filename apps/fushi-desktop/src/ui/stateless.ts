import { Schema } from "effect";

/** @hime5 fushi-desktop.stateless.stateless */
export const STATELESS = { model: Schema.Struct({}), message: Schema.Never };

/** @hime5 fushi-desktop.stateless.unchanging */
export const UNCHANGING = {
  init: (): typeof STATELESS.model.Type => ({}),
  update: <Model>({ model }: Readonly<{ model: Model }>): Model => model,
};
