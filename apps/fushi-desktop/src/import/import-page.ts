import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { Upload } from "lucide";

import { LABELS } from "#/config/index.ts";
import {
  ACCEPTED,
  ImportResults,
  Imports,
  ImportsMessage,
  outcomeOf,
} from "#/import/import-songs/index.ts";
import { Icon, Title } from "#/ui/index.ts";

/** @hime5 fushi-desktop.import-page.message */
const ImportMessage = UiSchema.TaggedEnum({
  EnteredDropZone: {},
  LeftDropZone: {},
  ChoseFiles: { files: Schema.Array(Schema.instanceOf(File)) },
});

/** @stability experimental */
export const ImportPage = Html.component({
  name: "ImportPage",
  props: Schema.Struct({ style: Schema.String }),
  model: Schema.Struct({ hovered: Schema.Boolean }),
  message: ImportMessage,
  reads: { imports: Imports },
}).make({
  init: () => ({ hovered: false }),
  update: {
    EnteredDropZone: (step) => step.evolve({ hovered: true }),
    LeftDropZone: (step) => step.evolve({ hovered: false }),
    ChoseFiles: (step, { files }) =>
      step
        .evolve({ hovered: false })
        .send(Imports, ImportsMessage.DroppedFiles({ style: step.props.style, files })),
  },
  view: (html, { hovered }) => {
    const { style } = html.props;
    return html.div.class("stack", "import").children(
      Title(html, LABELS.importSongs),
      html.label
        .class("drop-zone", hovered && "drop-zone-hovered")
        .dropTarget({ accepts: ["Files"], dropEffect: "copy" })
        .on("dragenter", ImportMessage.EnteredDropZone())
        .on("dragleave", ImportMessage.LeftDropZone())
        .on("drop", ({ files }) => ImportMessage.ChoseFiles({ files }))
        .children(
          Icon(html, Upload),
          LABELS.drop,
          html.input
            .attrs({ type: "file", multiple: "", accept: ACCEPTED })
            .value("")
            .on("change", ({ files }) => ImportMessage.ChoseFiles({ files })),
        ),
      ...ImportResults(html, { style, outcome: outcomeOf(html.reads.imports, style) }),
    );
  },
});
