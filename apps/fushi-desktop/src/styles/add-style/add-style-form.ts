import { Button } from "@r_masseater/dorvelin";
import { Schema, String as Str } from "effect";
import { Command, Component, Router, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";

import { LABELS } from "#/config/index.ts";
import { AppRoute } from "#/lib/index.ts";

import { AddStyle, addingStyle } from "./add-command.ts";
import { StyleName, StyleNameMessage } from "./style-name.ts";

/** @hime5 fushi-desktop.add-style-form.message */
const AddMessage = UiSchema.TaggedEnum({
  UpdatedName: { name: Schema.String },
  SubmittedName: {},
  SucceededAddStyle: { id: Schema.String },
  FailedAddStyle: {},
});

/** @stability experimental */
export const AddStyleForm = Html.component({
  name: "AddStyleForm",
  props: Schema.Struct({ baselines: Schema.Array(Schema.String) }),
  model: Schema.Struct({}),
  message: AddMessage,
  reads: { name: StyleName },
})
  .make({
    init: () => ({}),
    update: {
      UpdatedName: (step, { name }) => step.send(StyleName, StyleNameMessage.UpdatedName({ name })),
      SubmittedName: (step) => {
        const name = Str.trim(step.reads.name);
        if (Str.isEmpty(name)) {
          return step.model;
        }
        return step.run(
          AddStyle.make({ name, baselines: step.props.baselines }).pipe(
            Command.match({
              onSuccess: (id) => AddMessage.SucceededAddStyle({ id }),
              onFailure: () => AddMessage.FailedAddStyle(),
            }),
            Command.afterRefetch("Infinity"),
          ),
        );
      },
      SucceededAddStyle: (step, { id }) => {
        const added = AppRoute.Import({ params: { style: id } });
        return step
          .send(StyleName, StyleNameMessage.UpdatedName({ name: "" }))
          .run(Router.push(AppRoute, added).pipe(Command.asNoop));
      },
      FailedAddStyle: (step) => step.model,
    },
    view: (html) =>
      html.form
        .class("add-style")
        .on("submit", AddMessage.SubmittedName())
        .children(
          html.input
            .class("control", "control-text")
            .attrs({
              "aria-label": LABELS.styleName,
              placeholder: LABELS.styleName,
              autocomplete: "off",
            })
            .value(html.reads.name)
            .on("input", ({ value }) => AddMessage.UpdatedName({ name: value })),
          Button(html, {
            element: html.button.class("button").children(LABELS.addStyle),
            props: { type: "submit" },
          }),
        ),
  })
  .pipe(Component.provide(addingStyle));
