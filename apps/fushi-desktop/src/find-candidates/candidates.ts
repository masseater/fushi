import {
  bachTable,
  defaultLimits,
  habitsOf,
  mixHabitsOf,
  styleSongFromText,
  styleTableSchema,
  subjectSchema,
} from "@r_masseater/fumx-rules/habits";
import { Array as Arr, Effect, Option, Schema, pipe } from "effect";

import { fetchBaselineText } from "#/api/index.ts";
import type { CommandFailed } from "#/api/index.ts";
import { AUTOMATION, HARMONY, MIX } from "#/config/index.ts";
import { BACH } from "#/library/index.ts";
import type { Song } from "#/library/index.ts";

type Habit = ReturnType<typeof habitsOf>[number];

type MixHabitFound = ReturnType<typeof mixHabitsOf>[number];

type StyleSong = Effect.Success<ReturnType<typeof styleSongFromText>>;

type StyleTable = ReturnType<typeof styleTableSchema>["Type"];

/** @hime5 fushi-desktop.candidates.place */
export const PlaceSchema = Schema.Struct({
  song: Schema.String,
  bar: Schema.Finite,
  line: Schema.Finite,
  column: Schema.Finite,
});

/** @hime5 fushi-desktop.candidates.shares */
const SharesSchema = Schema.Struct({ share: Schema.Finite, baselineShare: Schema.Finite });

export type Shares = typeof SharesSchema.Type;

/** @hime5 fushi-desktop.candidates.candidate */
const CandidateSchema = Schema.Struct({
  key: Schema.String,
  category: Schema.String,
  subject: subjectSchema(),
  songs: Schema.Finite,
  count: Schema.Finite,
  evidence: Schema.Array(PlaceSchema),
  shares: Schema.Option(SharesSchema),
});

export type Candidate = typeof CandidateSchema.Type;

/** @hime5 fushi-desktop.candidates.found */
export const FoundSchema = Schema.Struct({
  baseline: Schema.String,
  list: Schema.Array(CandidateSchema),
});

export type Found = typeof FoundSchema.Type;

/** @hime5 fushi-desktop.candidates.find-failure */
type FindFailure =
  | CommandFailed
  | Schema.SchemaError
  | Effect.Error<ReturnType<typeof styleSongFromText>>;

const decodeTable = Schema.decodeEffect(Schema.fromJsonString(styleTableSchema()));

const baselineTable = (name: string): Effect.Effect<StyleTable, FindFailure> => {
  if (name === BACH) {
    return Effect.succeed(bachTable());
  }
  return fetchBaselineText(name).pipe(Effect.flatMap(decodeTable));
};

const habitKey = (habit: Pick<Habit, "context" | "next">): string =>
  `${habit.context} → ${habit.next}`;

const chordCandidate = (habit: Habit): Candidate => ({
  key: habitKey(habit),
  category: HARMONY,
  subject: { type: "chord", context: habit.context, next: habit.next },
  songs: habit.songs,
  count: habit.count,
  evidence: habit.evidence,
  shares: Option.some({ share: habit.share, baselineShare: habit.baselineShare }),
});

const categoryOf = (habit: MixHabitFound["habit"]): string => {
  if (habit.type === "move") {
    return AUTOMATION;
  }
  return MIX;
};

const mixCandidate = (found: MixHabitFound): Candidate => ({
  key: found.key,
  category: categoryOf(found.habit),
  subject: found.habit,
  songs: found.songs,
  count: found.count,
  evidence: found.evidence,
  shares: Option.none(),
});

/** @hime5 fushi-desktop.candidates.sources */
type Sources = Readonly<{ baseline: string; songs: readonly Song[] }>;

const listOf = (table: StyleTable, read: readonly StyleSong[]): readonly Candidate[] => [
  ...pipe(
    habitsOf({ songs: read, baseline: table, limits: defaultLimits() }),
    Arr.map(chordCandidate),
  ),
  ...pipe(mixHabitsOf({ songs: read, minSongs: defaultLimits().songs }), Arr.map(mixCandidate)),
];

export const foundIn = ({ baseline, songs }: Sources): Effect.Effect<Found, FindFailure> =>
  Effect.all(
    {
      table: baselineTable(baseline),
      read: Effect.forEach(
        songs,
        (song) => styleSongFromText({ name: song.name, text: song.fumx }),
        { concurrency: 1 },
      ),
    },
    { concurrency: 1 },
  ).pipe(Effect.map(({ table, read }) => ({ baseline: table.name, list: listOf(table, read) })));
