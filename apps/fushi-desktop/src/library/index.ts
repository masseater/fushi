export {
  BACH,
  aimsOf,
  countsOf,
  judgmentOf,
  judgmentsIn,
  songsOf,
  withAim,
  withBaseline,
  withJudgment,
  withSongs,
  withStyle,
  withoutJudgment,
  withoutSong,
} from "./library.ts";
export type { Aim, Change, Judgment, Library, Song, Style } from "./library.ts";
/** @internal */
export { changed, libraryAtom } from "./store.ts";
export { useBaselines, useChange, useLibrary } from "./store.ts";
