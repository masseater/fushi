import { TICKS_PER_WHOLE, readSong } from "@r_masseater/song-format";
import type { Song as ParsedSong } from "@r_masseater/song-format";
import { soundingsOf } from "@r_masseater/song-format/analysis";
import type { Sounding } from "@r_masseater/song-format/analysis";
import { Array as Arr, Effect, Number as Num, Option, Order, Record as Rec, pipe } from "effect";

import type { Snippet } from "#/lib/index.ts";

/** @hime5 fushi-desktop.song-view.quarters-per-whole */
const QUARTERS_PER_WHOLE = 4;
/** @hime5 fushi-desktop.song-view.quarter */
const QUARTER = TICKS_PER_WHOLE / QUARTERS_PER_WHOLE;
/** @hime5 fushi-desktop.song-view.before */
const BEFORE = 1;
/** @hime5 fushi-desktop.song-view.default-bpm */
const DEFAULT_BPM = 120;
/** @hime5 fushi-desktop.song-view.first-tick */
const FIRST_TICK = 0;

/** @hime5 fushi-desktop.song-view.section */
export type Section = Readonly<{ name: string; at: number }>;

/** @hime5 fushi-desktop.song-view.span */
export type Span = readonly [number, number];

/** @hime5 fushi-desktop.song-view.lane */
export type Lane = Readonly<{ track: string; spans: readonly Span[] }>;

/** @hime5 fushi-desktop.song-view.song-view */
export type SongView = Readonly<{
  bars: number;
  bpm: number;
  sections: readonly Section[];
  lanes: readonly Lane[];
  snippet: (bar: number) => Snippet;
}>;

const endOf = (song: ParsedSong): number =>
  pipe(
    Arr.last(song.bars),
    Option.match({ onNone: () => TICKS_PER_WHOLE, onSome: (bar) => bar.start + bar.length }),
  );

const sectionsOf = (song: ParsedSong, end: number): readonly Section[] =>
  pipe(
    song.bars,
    Arr.flatMap((bar) =>
      pipe(
        bar.section,
        Option.map((name) => ({ name, at: bar.start / end })),
        Option.toArray,
      ),
    ),
  );

const joinedTo = (done: readonly Span[], [from, to]: Span): readonly Span[] =>
  pipe(
    Arr.last(done),
    Option.filter(([, lastTo]) => from <= lastTo),
    Option.match({
      onNone: (): readonly Span[] => Arr.append(done, [from, to]),
      onSome: ([lastFrom, lastTo]): readonly Span[] =>
        Arr.append(Arr.dropRight(done, BEFORE), [lastFrom, Num.max(lastTo, to)]),
    }),
  );

const merged = (spans: readonly Span[]): readonly Span[] => {
  let done: readonly Span[] = Arr.empty();
  for (const span of Arr.sortWith(spans, ([from]) => from, Order.Number)) {
    done = joinedTo(done, span);
  }
  return done;
};

const lanesOf = (soundings: readonly Sounding[], end: number): readonly Lane[] =>
  pipe(
    soundings,
    Arr.groupBy((sounding) => sounding.track),
    Rec.toEntries,
    Arr.map(([track, notes]) => ({
      track,
      spans: merged(
        pipe(
          notes,
          Arr.map((note): Span => [note.start / end, note.end / end]),
        ),
      ),
    })),
  );

const bpmAt =
  (song: ParsedSong) =>
  (bar: number): number =>
    pipe(
      song.bars,
      Arr.findFirst((each) => each.index === bar),
      Option.match({ onNone: () => DEFAULT_BPM, onSome: (each) => each.tempo.bpm }),
    );

const snippetOf =
  (song: ParsedSong, soundings: readonly Sounding[]) =>
  (bar: number): Snippet => {
    const inRange = pipe(
      soundings,
      Arr.filter((sounding) => Num.between(sounding.bar, { minimum: bar - BEFORE, maximum: bar })),
    );
    const from = pipe(
      inRange,
      Arr.map((sounding) => sounding.start),
      Arr.match({
        onEmpty: () => FIRST_TICK,
        onNonEmpty: Arr.min(Num.Order),
      }),
    );
    return {
      bpm: bpmAt(song)(bar),
      notes: pipe(
        inRange,
        Arr.map((sounding) => ({
          start: (sounding.start - from) / QUARTER,
          length: (sounding.end - sounding.start) / QUARTER,
          midi: sounding.midi,
        })),
      ),
    };
  };

type Read = Effect.Success<ReturnType<typeof readSong>>;

const songIn = (source: Read): Option.Option<ParsedSong> => {
  if (source.status === "valid") {
    return Option.some(source.song);
  }
  return Option.none();
};

/** @hime5 fushi-desktop.song-view.song-text */
export type SongText = Readonly<{ name: string; fumx: string }>;

export const parsedSongOf = ({ name, fumx }: SongText): Effect.Effect<Option.Option<ParsedSong>> =>
  readSong({ path: `/${name}.fumx`, read: () => Effect.succeed(fumx) }).pipe(
    Effect.map(songIn),
    Effect.orElseSucceed(() => Option.none<ParsedSong>()),
  );

export const viewOf = (song: ParsedSong): SongView => {
  const soundings = soundingsOf(song);
  const end = endOf(song);
  return {
    bars: song.bars.length,
    bpm: pipe(
      Arr.head(song.bars),
      Option.match({ onNone: () => DEFAULT_BPM, onSome: (bar) => bar.tempo.bpm }),
    ),
    sections: sectionsOf(song, end),
    lanes: lanesOf(soundings, end),
    snippet: snippetOf(song, soundings),
  };
};
