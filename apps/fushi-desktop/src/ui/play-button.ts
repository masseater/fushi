import { Button } from "@r_masseater/dorvelin";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import { Play, Square } from "lucide";
import type { IconNode } from "lucide";

import { LABELS } from "#/config/index.ts";

import { Icon } from "./icon.ts";

const lookOf = (playing: boolean): Readonly<{ label: string; icon: IconNode }> => {
  if (playing) {
    return { label: LABELS.stop, icon: Square };
  }
  return { label: LABELS.play, icon: Play };
};

/** @stability experimental */
export const PlayButton = <Msg>(
  html: Html.H<Msg>,
  { playing, onPress }: Readonly<{ playing: boolean; onPress: NoInfer<Msg> }>,
): View.Content<Msg> => {
  const { label, icon } = lookOf(playing);
  const element = html.button
    .class("button", "button-icon")
    .attrs({ type: "button", "aria-label": label })
    .children(Icon(html, icon));
  return Button(html, { element, onPress });
};
