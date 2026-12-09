import { useCandidates } from "#/find-candidates/index.ts";
import type { Found } from "#/find-candidates/index.ts";
import { mapLoaded } from "#/lib/index.ts";
import type { Loaded } from "#/lib/index.ts";
import type { Library, Style } from "#/library/index.ts";

import { splitOf } from "./pending.ts";
import type { Split } from "./pending.ts";

/** @hime5 fushi-desktop.use-split.judging */
export type Judging = Readonly<{ found: Found; split: Split }>;

export const useJudging = (target: Readonly<{ library: Library; style: Style }>): Loaded<Judging> =>
  mapLoaded((found: Found): Judging => ({ found, split: splitOf(target)(found.list) }))(
    useCandidates(target),
  );
