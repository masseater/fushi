import { Layer } from "effect";

import { Imports, importingSongs } from "#/import/index.ts";
import { Drafts } from "#/judge/index.ts";
import { Player } from "#/lib/index.ts";
import { listingBaselines, loadingLibrary } from "#/library/index.ts";
import { StyleName } from "#/styles/index.ts";

/**
 * @hime5 fushi-desktop.providers.providers
 * @stability experimental
 */
export const PROVIDERS = [
  Player,
  Drafts,
  Imports,
  StyleName,
  Layer.mergeAll(loadingLibrary, listingBaselines, importingSongs),
] as const;
