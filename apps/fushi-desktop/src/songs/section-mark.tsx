import type { ReactNode } from "react";

import type { Section } from "#/song/index.ts";

/** @hime5 fushi-desktop.section-mark.width */
const WIDTH = 1000;
/** @hime5 fushi-desktop.section-mark.height */
const HEIGHT = 24;
/** @hime5 fushi-desktop.section-mark.baseline */
const BASELINE = 17;
/** @hime5 fushi-desktop.section-mark.inset */
const INSET = 4;
/** @hime5 fushi-desktop.section-mark.top */
const TOP = 0;

export const SectionMark = ({ section }: Readonly<{ section: Section }>): ReactNode => (
  <g>
    <line
      x1={section.at * WIDTH}
      x2={section.at * WIDTH}
      y1={TOP}
      y2={HEIGHT}
      className="stroke-border"
    />
    <text x={section.at * WIDTH + INSET} y={BASELINE} className="fill-muted-foreground text-sm">
      {section.name}
    </text>
  </g>
);
