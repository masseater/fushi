import { Option, Schema, String as Str, pipe } from "effect";
import { Command, Component, Router } from "effect/ui";
import { Html } from "effect/ui/html";

import { VERDICT } from "#/config/index.ts";
import { AppRoute } from "#/lib/index.ts";
import type { RouteValue } from "#/lib/index.ts";
import { AimSchema } from "#/library/index.ts";

import { DecideForm, DecideMessage, aimIn } from "./decide-form.ts";
import { Drafts, DraftsMessage, draftOf } from "./drafts.ts";
import { VerdictSwitch } from "./fields.ts";
import { DecisionSchema, JudgeHabit, NEW_AIM, judging } from "./judge-command.ts";

/** @stability experimental */
export const Decide = Html.component({
  name: "Decide",
  props: Schema.Struct({
    style: Schema.String,
    habit: Schema.String,
    subject: DecisionSchema.fields.subject,
    category: Schema.String,
    aims: Schema.Array(AimSchema),
    next: Schema.Option(Schema.String),
  }),
  model: Schema.Struct({}),
  message: DecideMessage,
  reads: { drafts: Drafts },
})
  .make({
    init: () => ({}),
    update: {
      PickedVerdict: (step, { verdict }) =>
        step.send(Drafts, DraftsMessage.PickedVerdict({ habit: step.props.habit, verdict })),
      ChoseAim: (step, { aim }) =>
        step.send(Drafts, DraftsMessage.ChoseAim({ habit: step.props.habit, aim })),
      UpdatedText: (step, { text }) =>
        step.send(Drafts, DraftsMessage.UpdatedText({ habit: step.props.habit, text })),
      SubmittedVerdict: (step, { verdict }) => {
        const { style, habit, subject, category, aims } = step.props;
        const draft = draftOf(step.reads.drafts, habit);
        const aim = aimIn(aims, draft);
        const text = Str.trim(draft.text);
        if (verdict !== VERDICT.reject && aim === NEW_AIM && Str.isEmpty(text)) {
          return step.model;
        }
        const judge = JudgeHabit.make({ style, habit, subject, category, verdict, aim, text });
        return step.run(
          judge.pipe(
            Command.match({
              onSuccess: () => DecideMessage.SucceededJudgeHabit(),
              onFailure: () => DecideMessage.FailedJudgeHabit(),
            }),
          ),
        );
      },
      SucceededJudgeHabit: (step) => {
        const { style, next } = step.props;
        const after = Option.match(next, {
          onNone: (): RouteValue => AppRoute.Judge({ params: { style } }),
          onSome: (habit): RouteValue => AppRoute.Habit({ params: { style, habit } }),
        });
        return step.run(Router.push(AppRoute, after).pipe(Command.asNoop));
      },
      FailedJudgeHabit: (step) => step.model,
    },
    view: (html) => {
      const { habit, aims } = html.props;
      const draft = draftOf(html.reads.drafts, habit);
      return html.div.class("decide").children(
        VerdictSwitch(html, {
          isOn: (verdict) => Option.contains(draft.verdict, verdict),
          picked: (verdict) => DecideMessage.PickedVerdict({ verdict }),
        }),
        pipe(
          draft.verdict,
          Option.map((verdict) => DecideForm(html, { verdict, draft, aims })),
          Option.getOrNull,
        ),
      );
    },
  })
  .pipe(Component.provide(judging));
