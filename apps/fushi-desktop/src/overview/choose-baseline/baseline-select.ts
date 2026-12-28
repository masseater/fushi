import { Array as Arr, pipe } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { LABELS } from "#/config/index.ts";
import { BACH } from "#/library/index.ts";

import { baselineName } from "./baseline.ts";

type Choice<Msg> = Readonly<{
  baseline: string;
  baselines: readonly string[];
  chose: (baseline: string) => Msg;
}>;

/** @stability experimental */
export const BaselineSelect = <Msg>(
  html: Html.H<Msg>,
  { baseline, baselines, chose }: Choice<Msg>,
): View.Content<Msg> => {
  const options = pipe(
    Arr.prepend(baselines, BACH),
    Arr.map((name) => html.option.attr("value", name).children(baselineName(name))),
  );
  const select = html.select
    .class("control")
    .value(baseline)
    .on("change", ({ value }) => chose(value))
    .children(options);
  return html.label.class("baseline").children(LABELS.baseline, select);
};
