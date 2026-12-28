import { Schema } from "effect";

const taggedError = Schema.TaggedError;

export class UnfoundHabits extends taggedError<UnfoundHabits, { readonly brand: unique symbol }>()(
  "UnfoundHabits",
  { message: Schema.String },
  { identifier: "UnfoundHabits" },
) {}
