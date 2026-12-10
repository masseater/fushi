import { Array as Arr, pipe } from "effect";
import type { ReactNode } from "react";

import type { Candidate } from "#/find-candidates/index.ts";
import { judgmentsIn } from "#/library/index.ts";
import type { Aim, Library, Song } from "#/library/index.ts";
import { Subtitle } from "#/ui/index.ts";

import { RuleItem } from "./rule-item.tsx";

export const AimSection = ({
  library,
  aim,
  candidates,
  songs,
}: Readonly<{
  library: Library;
  aim: Aim;
  candidates: readonly Candidate[];
  songs: readonly Song[];
}>): ReactNode => (
  <section className="grid gap-3">
    <Subtitle>{aim.name}</Subtitle>
    {pipe(
      judgmentsIn(library)(aim.id),
      Arr.map((judgment) => (
        <RuleItem key={judgment.habit} judgment={judgment} candidates={candidates} songs={songs} />
      )),
    )}
  </section>
);
