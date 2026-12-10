import { useAtomValue } from "@effect/atom-react";
import { Button } from "@r_masseater/masseater-utils/ui/button";
import { Array as Arr, Option } from "effect";
import type { ReactNode } from "react";

import { LABELS } from "#/config/index.ts";
import { outcomeAtom } from "#/import/import-songs/import.ts";
import { hrefOf } from "#/lib/index.ts";

export const JudgeLink = ({ current: style }: Readonly<{ current: string }>): ReactNode => {
  const outcome = useAtomValue(outcomeAtom(style));
  return (
    outcome.status === "done" &&
    Arr.isReadonlyArrayNonEmpty(outcome.added) && (
      <Button asChild className="justify-self-start">
        <a href={hrefOf({ page: "judge", style, habit: Option.none() })}>{LABELS.judgeHabits}</a>
      </Button>
    )
  );
};
