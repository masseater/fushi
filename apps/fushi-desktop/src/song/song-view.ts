import { readSong, soundingsOf, ticksPerWhole } from "@r_masseater/fumx/song";
import {
  Array as Arr,
  Effect,
  Number as Num,
  Option,
  Order,
  Record as Rec,
  Schema,
  pipe,
} from "effect";

import type { Snippet } from "#/lib/index.ts";

type Read = Effect.Success<ReturnType<typeof readSong>>;

type ParsedSong = Extract<Read, { status: "valid" }>["song"];

type Sounding = ReturnType<typeof soundingsOf>[number];

/** @hime5 fushi-desktop.song-view.quarters-per-whole */
const QUARTERS_PER_WHOLE = 4;
/** @hime5 fushi-desktop.song-view.quarter */
const QUARTER = ticksPerWhole() / QUARTERS_PER_WHOLE;
/** @hime5 fushi-desktop.song-view.before */
const BEFORE = 1;
/** @hime5 fushi-desktop.song-view.default-bpm */
const DEFAULT_BPM = 120;
/** @hime5 fushi-desktop.song-view.first-tick */
const FIRST_TICK = 0;

/** @hime5 fushi-desktop.song-view.section */
const SectionSchema = Schema.Struct({ name: Schema.String, at: Schema.Finite });

export type Section = typeof SectionSchema.Type;

/** @hime5 fushi-desktop.song-view.span */
const SpanSchema = Schema.Tuple([Schema.Finite, Schema.Finite]);

type Span = typeof SpanSchema.Type;

/** @hime5 fushi-desktop.song-view.lane */
const LaneSchema = Schema.Struct({ track: Schema.String, spans: Schema.Array(SpanSchema) });

export type Lane = typeof LaneSchema.Type;

/** @hime5 fushi-desktop.song-view.bar */
const BarSchema = Schema.Struct({ index: Schema.Finite, bpm: Schema.Finite });

/** @hime5 fushi-desktop.song-view.sounded */
const SoundedSchema = Schema.Struct({
  bar: Schema.Finite,
  start: Schema.Finite,
  end: Schema.Finite,
  midi: Schema.Finite,
});

/** @hime5 fushi-desktop.song-view.song-view */
export const SongViewSchema = Schema.Struct({
  bars: Schema.Array(BarSchema),
  sections: Schema.Array(SectionSchema),
  lanes: Schema.Array(LaneSchema),
  notes: Schema.Array(SoundedSchema),
});

export type SongView = typeof SongViewSchema.Type;

const endOf = (song: ParsedSong): number =>
  pipe(
    Arr.last(song.bars),
    Option.match({ onNone: ticksPerWhole, onSome: (bar) => bar.start + bar.length }),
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

const bpmAt = (bars: SongView["bars"], bar: number): number =>
  pipe(
    bars,
    Arr.findFirst((each) => each.index === bar),
    Option.match({ onNone: () => DEFAULT_BPM, onSome: (each) => each.bpm }),
  );

export const bpmOf = ({ bars }: SongView): number =>
  pipe(Arr.head(bars), Option.match({ onNone: () => DEFAULT_BPM, onSome: (bar) => bar.bpm }));

export const snippetAt =
  (bar: number) =>
  ({ bars, notes }: SongView): Snippet => {
    const inRange = pipe(
      notes,
      Arr.filter((note) => Num.between(note.bar, { minimum: bar - BEFORE, maximum: bar })),
    );
    const from = pipe(
      inRange,
      Arr.map((note) => note.start),
      Arr.match({
        onEmpty: () => FIRST_TICK,
        onNonEmpty: Arr.min(Num.Order),
      }),
    );
    return {
      bpm: bpmAt(bars, bar),
      notes: pipe(
        inRange,
        Arr.map((note) => ({
          start: (note.start - from) / QUARTER,
          length: (note.end - note.start) / QUARTER,
          midi: note.midi,
        })),
      ),
    };
  };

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
    bars: pipe(
      song.bars,
      Arr.map((bar) => ({ index: bar.index, bpm: bar.tempo.bpm })),
    ),
    sections: sectionsOf(song, end),
    lanes: lanesOf(soundings, end),
    notes: pipe(
      soundings,
      Arr.map((note) => ({ bar: note.bar, start: note.start, end: note.end, midi: note.midi })),
    ),
  };
};
