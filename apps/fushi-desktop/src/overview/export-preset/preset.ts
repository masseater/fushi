import { styleRulesSchema } from "@r_masseater/fumx-rules/habits";
import { Array as Arr, Effect, Option, Schema, pipe } from "effect";
import { Command } from "effect/ui";

import { savePresetText } from "#/api/index.ts";
import type { Verdict } from "#/config/index.ts";
import { LibrarySchema, StyleSchema } from "#/library/index.ts";
import type { Judgment, Library, Style } from "#/library/index.ts";

type StyleRules = ReturnType<typeof styleRulesSchema>["Type"];

type HabitRule = StyleRules["habits"][number];

const KINDS: Readonly<Record<Verdict, Option.Option<HabitRule["kind"]>>> = {
  keep: Option.some("keep"),
  fix: Option.some("fix"),
  suggest: Option.some("suggest"),
  reject: Option.none(),
};

const aimName =
  (library: Library) =>
  (id: string): string =>
    pipe(
      library.aims,
      Arr.findFirst((aim) => aim.id === id),
      Option.match({ onNone: () => id, onSome: (aim) => aim.name }),
    );

const ruleOf =
  (library: Library) =>
  (judgment: Judgment): Option.Option<HabitRule> =>
    Option.all({ kind: KINDS[judgment.verdict], aim: Option.fromNullishOr(judgment.aim) }).pipe(
      Option.map(({ kind, aim }) => ({
        habit: judgment.subject,
        kind,
        aim: aimName(library)(aim),
      })),
    );

const rulesOf =
  (library: Library) =>
  (style: Style): StyleRules => ({
    name: style.name,
    habits: pipe(
      library.judgments,
      Arr.filter((judgment) => judgment.style === style.id),
      Arr.map(ruleOf(library)),
      Arr.getSomes,
    ),
  });

const encode = Schema.encodeEffect(Schema.fromJsonString(styleRulesSchema()));

/** @stability experimental */
export class ExportPreset extends Command.Service<ExportPreset>()("fushi/ExportPreset", {
  args: { library: LibrarySchema, style: StyleSchema },
}) {}

/**
 * @hime5 fushi-desktop.preset.exporting
 * @stability experimental
 */
export const exporting = ExportPreset.toLayer(({ library, style }) =>
  encode(rulesOf(library)(style)).pipe(
    Effect.flatMap((json) => savePresetText({ name: style.name, json })),
    Effect.tapError(Effect.logError),
    Effect.ignore,
  ),
);
