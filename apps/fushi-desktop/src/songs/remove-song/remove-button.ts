import { Button } from "@r_masseater/dorvelin";
import { Schema } from "effect";
import { Command, Component, Router, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Trash2 } from "lucide";

import { LABELS } from "#/config/index.ts";
import { AppRoute } from "#/lib/index.ts";
import { SongSchema } from "#/library/index.ts";
import { Icon } from "#/ui/index.ts";

import { RemoveSong, removingSong } from "./remove-command.ts";

/** @hime5 fushi-desktop.remove-button.message */
const RemoveMessage = UiSchema.TaggedEnum({
  ClickedRemove: {},
  SucceededRemoveSong: {},
  FailedRemoveSong: {},
});

/** @stability experimental */
export const RemoveButton = Html.component({
  name: "RemoveButton",
  props: Schema.Struct({ song: SongSchema }),
  model: Schema.Struct({}),
  message: RemoveMessage,
})
  .make({
    init: () => ({}),
    update: {
      ClickedRemove: (step) =>
        step.run(
          RemoveSong.make({ id: step.props.song.id }).pipe(
            Command.match({
              onSuccess: () => RemoveMessage.SucceededRemoveSong(),
              onFailure: () => RemoveMessage.FailedRemoveSong(),
            }),
          ),
        ),
      SucceededRemoveSong: (step) => {
        const list = AppRoute.Songs({ params: { style: step.props.song.style } });
        return step.run(Router.push(AppRoute, list).pipe(Command.asNoop));
      },
      FailedRemoveSong: (step) => step.model,
    },
    view: (html) => {
      const element = html.button.class("button").children(Icon(html, Trash2), LABELS.removeSong);
      return Button(html, { element, onPress: RemoveMessage.ClickedRemove() });
    },
  })
  .pipe(Component.provide(removingSong));
