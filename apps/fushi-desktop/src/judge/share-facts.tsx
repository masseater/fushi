import type { ReactNode } from "react";

import { LABELS } from "#/config/index.ts";
import type { Shares } from "#/find-candidates/index.ts";
import { Fact } from "#/ui/index.ts";

/** @hime5 fushi-desktop.share-facts.percent */
const PERCENT = 100;

const percent = (share: number): string => `${Math.round(share * PERCENT)}%`;

export const ShareFacts = ({ shares }: Readonly<{ shares: Shares }>): ReactNode => (
  <>
    <Fact>{`${LABELS.inSongs} ${percent(shares.share)}`}</Fact>
    <Fact>{`${LABELS.inBaseline} ${percent(shares.baselineShare)}`}</Fact>
  </>
);
