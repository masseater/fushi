import { LABELS } from "#/config/index.ts";
import { BACH } from "#/library/index.ts";

export const baselineName = (name: string): string => {
  if (name === BACH) {
    return LABELS.bach;
  }
  return `${LABELS.chordonomicon} ${name}`;
};
