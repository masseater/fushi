import { Option } from "effect";
import type { ReactNode } from "react";

import { nextOf } from "#/features/judge/model/pending.ts";
import type { Judging } from "#/features/judge/model/use-split.ts";
import { LABELS } from "#/shared/config/index.ts";
import { Evidence } from "#/shared/find-candidates/index.ts";
import type { Candidate } from "#/shared/find-candidates/index.ts";
import { songsOf } from "#/shared/library/index.ts";
import type { Library, Style } from "#/shared/library/index.ts";
import { Subtitle, Title } from "#/shared/ui/index.ts";

import { HabitFacts } from "./habit-facts.tsx";
import { HabitVerdict } from "./habit-verdict.tsx";

export const HabitView = ({
  library,
  current: style,
  judging,
  candidate,
}: Readonly<{
  library: Library;
  current: Style;
  judging: Judging;
  candidate: Candidate;
}>): ReactNode => {
  const songs = songsOf(library)(style.id);
  return (
    <div className="grid gap-3">
      {Option.isSome(candidate.shares) && (
        <p className="text-muted-foreground text-xs">{`${LABELS.harmonyAgainst} ${judging.found.baseline}`}</p>
      )}
      <Title>{candidate.key}</Title>
      <HabitFacts candidate={candidate} songs={songs.length} />
      <Subtitle>{LABELS.where}</Subtitle>
      <Evidence candidate={candidate} songs={songs} />
      <Subtitle>{LABELS.judge}</Subtitle>
      <HabitVerdict
        library={library}
        current={style}
        candidate={candidate}
        next={nextOf(judging.split)(candidate.key)}
      />
    </div>
  );
};
