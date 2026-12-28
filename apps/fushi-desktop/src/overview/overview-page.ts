import { Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";

import { LABELS } from "#/config/index.ts";
import { LibrarySchema, StyleSchema, songsOf } from "#/library/index.ts";
import {
  BaselineSelect,
  ChooseBaseline,
  choosingBaseline,
} from "#/overview/choose-baseline/index.ts";
import { ExportButton } from "#/overview/export-preset/index.ts";
import { Subtitle, Title } from "#/ui/index.ts";

import { CategoryTable } from "./category-table.ts";
import { SongLinks } from "./song-links.ts";

/** @hime5 fushi-desktop.overview-page.message */
const OverviewMessage = UiSchema.TaggedEnum({
  ChoseBaseline: { baseline: Schema.String },
});

/** @stability experimental */
export const OverviewPage = Html.component({
  name: "OverviewPage",
  props: Schema.Struct({
    library: LibrarySchema,
    style: StyleSchema,
    baselines: Schema.Array(Schema.String),
  }),
  model: Schema.Struct({}),
  message: OverviewMessage,
})
  .make({
    init: () => ({}),
    update: {
      ChoseBaseline: (step, { baseline }) =>
        step.run(ChooseBaseline.make({ style: step.props.style.id, baseline })),
    },
    view: (html) => {
      const { library, style, baselines } = html.props;
      return html.div.class("stack").children(
        Title(html, style.name),
        BaselineSelect(html, {
          baseline: style.baseline,
          baselines,
          chose: (baseline) => OverviewMessage.ChoseBaseline({ baseline }),
        }),
        ExportButton(html, { props: { library, style } }),
        Subtitle(html, LABELS.categories),
        CategoryTable(html, { library, style: style.id }),
        Subtitle(html, LABELS.analyzed),
        SongLinks(html, { style: style.id, songs: songsOf(library)(style.id) }),
      );
    },
  })
  .pipe(Component.provide(choosingBaseline));
