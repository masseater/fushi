import { Array as Arr, Option } from "effect";
import type { ReactNode } from "react";

import { LABELS } from "#/config/index.ts";
import { shownOf } from "#/judge/pending.ts";
import { useJudging } from "#/judge/use-split.ts";
import { readyValue } from "#/lib/index.ts";
import type { Library, Style } from "#/library/index.ts";
import { NavHeading } from "#/ui/index.ts";

import { HabitLinks } from "./habit-links.tsx";

export const JudgeNav = ({
  library,
  current: style,
  habit,
}: Readonly<{ library: Library; current: Style; habit: Option.Option<string> }>): ReactNode => {
  const judging = readyValue(useJudging({ library, style }));
  if (Option.isNone(judging)) {
    return [];
  }
  const { split } = judging.value;
  const current = habit.pipe(
    shownOf(split),
    Option.map((shown) => shown.key),
  );
  return (
    <>
      <NavHeading>
        {LABELS.pending}
        {LABELS.space}
        {split.pending.length}
      </NavHeading>
      <HabitLinks current={style.id} candidates={split.pending} selected={current} />
      {Arr.isReadonlyArrayNonEmpty(split.judged) && <NavHeading>{LABELS.judged}</NavHeading>}
      <HabitLinks current={style.id} candidates={split.judged} selected={current} />
    </>
  );
};
