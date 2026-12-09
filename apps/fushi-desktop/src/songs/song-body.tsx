import { Option } from "effect";
import type { ReactNode } from "react";

import { LABELS } from "#/config/index.ts";
import { readyValue } from "#/lib/index.ts";
import { useSongView } from "#/song/index.ts";
import { Failure } from "#/ui/index.ts";

import { SongFacts } from "./song-facts.tsx";

export const SongBody = ({ fumx }: Readonly<{ fumx: string }>): ReactNode =>
  Option.match(readyValue(useSongView(fumx)), {
    onNone: () => [],
    onSome: Option.match({
      onNone: () => <Failure>{LABELS.unreadable}</Failure>,
      onSome: (view) => <SongFacts view={view} />,
    }),
  });
