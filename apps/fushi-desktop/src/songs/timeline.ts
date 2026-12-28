import { Array as Arr, pipe } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { LABELS } from "#/config/index.ts";
import type { Lane, Section, SongView } from "#/song/index.ts";

/** @hime5 fushi-desktop.timeline.lane */
const LANE = { width: 100, height: 10, inset: 2 };

/** @hime5 fushi-desktop.timeline.mark */
const MARK = { width: 1000, height: 24, baseline: 17, inset: 4 };

const LaneRow = <Msg>(
  html: Html.H<Msg>,
  { label, drawing }: Readonly<{ label: string; drawing: View.Content<Msg> }>,
): View.Content<Msg> =>
  html.div.class("lane").children(html.span.attr("title", label).children(label), drawing);

const SectionMark = <Msg>(html: Html.H<Msg>, { name, at }: Section): View.Content<Msg> =>
  html.g.children(
    html.line.attrs({
      x1: `${at * MARK.width}`,
      x2: `${at * MARK.width}`,
      y1: "0",
      y2: `${MARK.height}`,
    }),
    html.svgText
      .attrs({ x: `${at * MARK.width + MARK.inset}`, y: `${MARK.baseline}` })
      .children(name),
  );

const SectionMarks = <Msg>(html: Html.H<Msg>, sections: readonly Section[]): View.Content<Msg> => {
  const marks = pipe(
    sections,
    Arr.map((section) => SectionMark(html, section)),
  );
  const drawing = html.svg
    .class("marks")
    .attrs({ viewBox: `0 0 ${MARK.width} ${MARK.height}`, "aria-hidden": "true" })
    .children(marks);
  return LaneRow(html, { label: LABELS.sections, drawing });
};

const TrackLane = <Msg>(html: Html.H<Msg>, { track, spans }: Lane): View.Content<Msg> => {
  const bars = pipe(
    spans,
    Arr.map(([start, end]) =>
      html.rect.class("bar").attrs({
        x: `${start * LANE.width}`,
        y: `${LANE.inset}`,
        width: `${(end - start) * LANE.width}`,
        height: `${LANE.height - LANE.inset - LANE.inset}`,
      }),
    ),
  );
  const drawing = html.svg
    .class("track")
    .attrs({
      viewBox: `0 0 ${LANE.width} ${LANE.height}`,
      preserveAspectRatio: "none",
      "aria-hidden": "true",
    })
    .children(bars);
  return LaneRow(html, { label: track, drawing });
};

/** @stability experimental */
export const Timeline = <Msg>(
  html: Html.H<Msg>,
  { sections, lanes }: SongView,
): View.Content<Msg> =>
  html.div.class("timeline").children(
    SectionMarks(html, sections),
    ...pipe(
      lanes,
      Arr.map((lane) => TrackLane(html, lane)),
    ),
  );
