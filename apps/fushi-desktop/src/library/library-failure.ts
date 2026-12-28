import { Schema } from "effect";

import { CommandFailed } from "#/api/index.ts";

const taggedError = Schema.TaggedError;

export class UnreadableLibrary extends taggedError<
  UnreadableLibrary,
  { readonly brand: unique symbol }
>()("UnreadableLibrary", { message: Schema.String }, { identifier: "UnreadableLibrary" }) {}

export const unreadable = ({ message }: Schema.SchemaError): UnreadableLibrary =>
  UnreadableLibrary.make({ message });

/** @hime5 fushi-desktop.library-failure.schema */
export const LibraryFailureSchema = Schema.Union([CommandFailed, UnreadableLibrary]);

export type LibraryFailure = typeof LibraryFailureSchema.Type;
