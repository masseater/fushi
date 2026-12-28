import { Schema } from "effect";
import { Query } from "effect/ui";

import { CommandFailed, fetchBaselines } from "#/api/index.ts";

/** @stability experimental */
export class ListBaselines extends Query.Service<ListBaselines>()("fushi/ListBaselines", {
  success: Schema.Array(Schema.String),
  error: CommandFailed,
  staleTime: "Infinity",
}) {}

/**
 * @hime5 fushi-desktop.baselines.listing-baselines
 * @stability experimental
 */
export const listingBaselines = ListBaselines.toLayer(() => fetchBaselines);
