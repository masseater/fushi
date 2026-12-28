import { Effect, Option, Schema } from "effect";
import { Query } from "effect/ui";

import { fetchLibraryText, saveLibraryText } from "#/api/index.ts";

import { LibraryFailureSchema, unreadable } from "./library-failure.ts";
import type { LibraryFailure } from "./library-failure.ts";
import { EMPTY_LIBRARY, LibrarySchema } from "./library.ts";
import type { Change, Library } from "./library.ts";

/** @hime5 fushi-desktop.store.library-json */
const LibraryJson = Schema.fromJsonString(LibrarySchema);

const decode = Schema.decodeEffect(LibraryJson);

const encode = Schema.encodeEffect(LibraryJson);

/** @hime5 fushi-desktop.store.fetch-library */
const fetchLibrary: Effect.Effect<Library, LibraryFailure> = fetchLibraryText.pipe(
  Effect.flatMap(
    Option.match({
      onNone: () => Effect.succeed(EMPTY_LIBRARY),
      onSome: (text) => decode(text).pipe(Effect.mapError(unreadable)),
    }),
  ),
);

export const changed = (change: Change): Effect.Effect<void, LibraryFailure> =>
  fetchLibrary.pipe(
    Effect.flatMap((library) => encode(change(library)).pipe(Effect.mapError(unreadable))),
    Effect.flatMap(saveLibraryText),
    Effect.tapError(Effect.logError),
    Effect.uninterruptible,
  );

/** @stability experimental */
export class LoadLibrary extends Query.Service<LoadLibrary>()("fushi/LoadLibrary", {
  success: LibrarySchema,
  error: LibraryFailureSchema,
  staleTime: "Infinity",
}) {}

/**
 * @hime5 fushi-desktop.store.loading-library
 * @stability experimental
 */
export const loadingLibrary = LoadLibrary.toLayer(() => fetchLibrary);
