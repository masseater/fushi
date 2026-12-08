import type { ReactNode } from "react";

import { BaselineSelect } from "#/features/overview/choose-baseline/index.ts";
import { ExportButton } from "#/features/overview/export-preset/index.ts";
import { LABELS } from "#/shared/config/index.ts";
import { songsOf } from "#/shared/library/index.ts";
import type { Library, Style } from "#/shared/library/index.ts";
import { Subtitle, Title } from "#/shared/ui/index.ts";

import { CategoryTable } from "./category-table.tsx";
import { SongLinks } from "./song-links.tsx";

export const OverviewPage = ({
  library,
  current: style,
  baselines,
}: Readonly<{ library: Library; current: Style; baselines: readonly string[] }>): ReactNode => (
  <div className="grid gap-3">
    <Title>{style.name}</Title>
    <BaselineSelect current={style} baselines={baselines} />
    <ExportButton library={library} current={style} />
    <Subtitle>{LABELS.categories}</Subtitle>
    <CategoryTable library={library} current={style} />
    <Subtitle>{LABELS.analyzed}</Subtitle>
    <SongLinks current={style.id} songs={songsOf(library)(style.id)} />
  </div>
);
