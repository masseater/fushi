import type { ReactNode } from "react";

import { LABELS } from "#/config/index.ts";
import { DropZone, ImportResults, JudgeLink } from "#/import/import-songs/index.ts";
import type { Style } from "#/library/index.ts";
import { Title } from "#/ui/index.ts";

export const ImportPage = ({ current: style }: Readonly<{ current: Style }>): ReactNode => (
  <div className="grid gap-4">
    <Title>{LABELS.importSongs}</Title>
    <DropZone current={style.id} />
    <ImportResults current={style.id} />
    <JudgeLink current={style.id} />
  </div>
);
