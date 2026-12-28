import { Button } from "@r_masseater/dorvelin";
import { Array as Arr, Option, Schema, pipe } from "effect";
import { UiSchema } from "effect/ui";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { LABELS, VERDICT, VERDICTS, VERDICT_ACTIONS } from "#/config/index.ts";
import type { Verdict } from "#/config/index.ts";
import type { Aim } from "#/library/index.ts";

import type { draftOf } from "./drafts.ts";
import { AimSelect, TextField } from "./fields.ts";
import { NEW_AIM } from "./judge-command.ts";

/**
 * @hime5 fushi-desktop.decide-form.message
 * @stability experimental
 */
export const DecideMessage = UiSchema.TaggedEnum({
  PickedVerdict: { verdict: Schema.Literals(VERDICTS) },
  ChoseAim: { aim: Schema.String },
  UpdatedText: { text: Schema.String },
  SubmittedVerdict: { verdict: Schema.Literals(VERDICTS) },
  SucceededJudgeHabit: {},
  FailedJudgeHabit: {},
});

type Message = typeof DecideMessage.Type;

type Draft = ReturnType<typeof draftOf>;

export const aimIn = (aims: readonly Aim[], { aim }: Draft): string =>
  pipe(
    aim,
    Option.orElse(() => Option.map(Arr.head(aims), ({ id }) => id)),
    Option.getOrElse(() => NEW_AIM),
  );

/** @hime5 fushi-desktop.decide-form.drawn */
type Drawn = Readonly<{ verdict: Verdict; draft: Draft; aims: readonly Aim[] }>;

const Fields = (
  html: Html.H<Message>,
  { verdict, draft, aims }: Drawn,
): readonly View.Content<Message>[] => {
  const field = (label: string): View.Content<Message> =>
    TextField(html, {
      text: draft.text,
      label,
      updated: (text) => DecideMessage.UpdatedText({ text }),
    });
  if (verdict === VERDICT.reject) {
    return [field(LABELS.reason)];
  }
  const aim = aimIn(aims, draft);
  const select = AimSelect(html, {
    aims,
    aim,
    chose: (chosen) => DecideMessage.ChoseAim({ aim: chosen }),
  });
  if (aim === NEW_AIM) {
    return [select, field(LABELS.newAimName)];
  }
  return [select];
};

/** @stability experimental */
export const DecideForm = (html: Html.H<Message>, drawn: Drawn): View.Content<Message> => {
  const { verdict } = drawn;
  const element = html.button.class("button", "button-primary").children(VERDICT_ACTIONS[verdict]);
  return html.form
    .class("row")
    .on("submit", DecideMessage.SubmittedVerdict({ verdict }))
    .children(...Fields(html, drawn), Button(html, { element, props: { type: "submit" } }));
};
