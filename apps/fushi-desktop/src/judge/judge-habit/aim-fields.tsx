import { useAtomValue } from "@effect/atom-react";
import type { ReactNode } from "react";

import { LABELS } from "#/config/index.ts";
import { NEW_AIM, aimChoiceAtom, chosenAim } from "#/judge/judge-habit/decide.ts";
import type { Aim } from "#/library/index.ts";

import { AimSelect } from "./aim-select.tsx";
import { TextField } from "./text-field.tsx";

export const AimFields = ({
  habit,
  aims,
}: Readonly<{ habit: string; aims: readonly Aim[] }>): ReactNode => {
  const aim = chosenAim({ aims, chosen: useAtomValue(aimChoiceAtom(habit)) });
  return (
    <>
      <AimSelect habit={habit} aims={aims} />
      {aim === NEW_AIM && <TextField habit={habit} label={LABELS.newAimName} />}
    </>
  );
};
