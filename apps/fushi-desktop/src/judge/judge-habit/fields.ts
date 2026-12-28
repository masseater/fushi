import { Array as Arr, pipe } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { LABELS, VERDICTS, VERDICT_LABELS } from "#/config/index.ts";
import type { Verdict } from "#/config/index.ts";
import type { Aim } from "#/library/index.ts";

import { NEW_AIM } from "./judge-command.ts";

type Switched<Msg> = Readonly<{
  isOn: (verdict: Verdict) => boolean;
  picked: (verdict: Verdict) => Msg;
}>;

/** @stability experimental */
export const VerdictSwitch = <Msg>(
  html: Html.H<Msg>,
  { isOn, picked }: Switched<Msg>,
): View.Content<Msg> =>
  html.fieldset
    .class("verdicts")
    .attr("aria-label", LABELS.judge)
    .children(
      pipe(
        VERDICTS,
        Arr.map((verdict) =>
          html.button
            .attrs({ type: "button", "aria-pressed": `${isOn(verdict)}` })
            .on("click", picked(verdict))
            .children(VERDICT_LABELS[verdict]),
        ),
      ),
    );

type Selected<Msg> = Readonly<{ aims: readonly Aim[]; aim: string; chose: (aim: string) => Msg }>;

/** @stability experimental */
export const AimSelect = <Msg>(
  html: Html.H<Msg>,
  { aims, aim, chose }: Selected<Msg>,
): View.Content<Msg> =>
  html.select
    .class("control")
    .attr("aria-label", LABELS.aim)
    .value(aim)
    .on("change", ({ value }) => chose(value))
    .children(
      ...pipe(
        aims,
        Arr.map(({ id, name }) => html.option.attr("value", id).children(name)),
      ),
      html.option.attr("value", NEW_AIM).children(LABELS.newAim),
    );

type Typed<Msg> = Readonly<{ text: string; label: string; updated: (text: string) => Msg }>;

/** @stability experimental */
export const TextField = <Msg>(
  html: Html.H<Msg>,
  { text, label, updated }: Typed<Msg>,
): View.Content<Msg> =>
  html.input
    .class("control", "control-text")
    .attrs({ "aria-label": label, placeholder: label, autocomplete: "off" })
    .value(text)
    .on("input", ({ value }) => updated(value));
