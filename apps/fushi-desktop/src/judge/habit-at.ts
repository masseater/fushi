import { Schema } from "effect";

import { habitsFound } from "#/find-candidates/index.ts";
import { LibrarySchema, StyleSchema } from "#/library/index.ts";
import { STATELESS } from "#/ui/index.ts";

/**
 * @hime5 fushi-desktop.habit-at.habit-at
 * @stability experimental
 */
export const HABIT_AT = {
  ...STATELESS,
  props: Schema.Struct({
    library: LibrarySchema,
    style: StyleSchema,
    habit: Schema.Option(Schema.String),
  }),
  queries: { found: habitsFound },
};
