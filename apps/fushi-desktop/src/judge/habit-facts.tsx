import { Option } from "effect";
import type { ReactNode } from "react";

import { LABELS } from "#/config/index.ts";
import type { Candidate } from "#/find-candidates/index.ts";
import { Fact } from "#/ui/index.ts";

import { ShareFacts } from "./share-facts.tsx";

export const HabitFacts = ({
  candidate,
  songs,
}: Readonly<{ candidate: Candidate; songs: number }>): ReactNode => (
  <div className="flex flex-wrap gap-2">
    <Fact>{`${candidate.songs}${LABELS.separator}${songs} ${LABELS.songs}`}</Fact>
    <Fact>{`${candidate.count} ${LABELS.times}`}</Fact>
    {Option.isSome(candidate.shares) && <ShareFacts shares={candidate.shares.value} />}
  </div>
);
