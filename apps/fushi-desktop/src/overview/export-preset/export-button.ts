import { Button } from "@r_masseater/dorvelin";
import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { FileDown } from "lucide";

import { LABELS } from "#/config/index.ts";
import { LibrarySchema, StyleSchema } from "#/library/index.ts";
import { Icon } from "#/ui/index.ts";

import { ExportPreset, exporting } from "./preset.ts";

/** @hime5 fushi-desktop.export-button.message */
const ExportMessage = UiSchema.TaggedEnum({ ClickedExport: {} });

/** @stability experimental */
export const ExportButton = Html.component({
  name: "ExportButton",
  props: Schema.Struct({ library: LibrarySchema, style: StyleSchema }),
  model: Schema.Struct({}),
  message: ExportMessage,
})
  .make({
    init: () => ({}),
    update: { ClickedExport: (step) => step.run(ExportPreset.make(step.props)) },
    view: (html) => {
      const element = html.button
        .class("button")
        .children(Icon(html, FileDown), LABELS.exportPreset);
      return Button(html, { element, onPress: ExportMessage.ClickedExport() });
    },
  })
  .pipe(Component.provide(exporting));
