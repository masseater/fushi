import { Button } from "@r_masseater/dorvelin";
import { Option, Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";
import { Undo2 } from "lucide";

import { LABELS, VERDICTS } from "#/config/index.ts";
import { AppRoute } from "#/lib/index.ts";
import { AimSchema } from "#/library/index.ts";
import type { Aim } from "#/library/index.ts";
import { Icon, VerdictChip } from "#/ui/index.ts";

import { UndoJudgment, undoing } from "./undo-command.ts";

/** @hime5 fushi-desktop.judged.message */
const JudgedMessage = UiSchema.TaggedEnum({ ClickedUndo: {} });

const JudgedNote = <Msg>(
  html: Html.H<Msg>,
  { aim, reason }: Readonly<{ aim: Option.Option<Aim>; reason: string }>,
): View.Content<Msg> =>
  Option.match(aim, {
    onNone: () => html.span.class("quiet").children(reason),
    onSome: ({ style, category, name }) =>
      html.a
        .class("link")
        .attr("href", AppRoute.Category.href({ params: { style, category } }))
        .children(name),
  });

/** @stability experimental */
export const Judged = Html.component({
  name: "Judged",
  props: Schema.Struct({
    style: Schema.String,
    habit: Schema.String,
    verdict: Schema.Literals(VERDICTS),
    aim: Schema.Option(AimSchema),
    reason: Schema.String,
  }),
  model: Schema.Struct({}),
  message: JudgedMessage,
})
  .make({
    init: () => ({}),
    update: {
      ClickedUndo: (step) =>
        step.run(UndoJudgment.make({ style: step.props.style, habit: step.props.habit })),
    },
    view: (html) => {
      const { verdict, aim, reason } = html.props;
      const element = html.button
        .class("button")
        .attr("type", "button")
        .children(Icon(html, Undo2), LABELS.undo);
      return html.div
        .class("row", "body")
        .children(
          VerdictChip(html, verdict),
          JudgedNote(html, { aim, reason }),
          Button(html, { element, onPress: JudgedMessage.ClickedUndo() }),
        );
    },
  })
  .pipe(Component.provide(undoing));
