import {
  bachTable,
  defaultLimits,
  habitsOf,
  mixHabitsOf,
  styleSongFromText,
  styleTableSchema,
} from "@r_masseater/fumx-rules/habits";
import { Array as Arr, Effect, Option, Schema, pipe } from "effect";

import { fetchBaselineText } from "#/api/index.ts";
import type { CommandFailed } from "#/api/index.ts";
import { AUTOMATION, HARMONY, MIX } from "#/config/index.ts";
import { BACH } from "#/library/index.ts";
import type { Judgment, Song } from "#/library/index.ts";

type Habit = ReturnType<typeof habitsOf>[number];

type MixHabitFound = ReturnType<typeof mixHabitsOf>[number];

type StyleSong = Effect.Success<ReturnType<typeof styleSongFromText>>;

type StyleTable = ReturnType<typeof styleTableSchema>["Type"];

/** @hime5 fushi-desktop.candidates.shares */
export type Shares = Readonly<{ share: number; baselineShare: number }>;

/** @hime5 fushi-desktop.candidates.candidate */
export type Candidate = Readonly<{
  key: string;
  category: string;
  subject: Judgment["subject"];
  songs: number;
  count: number;
  evidence: Habit["evidence"];
  shares: Option.Option<Shares>;
}>;

/** @hime5 fushi-desktop.candidates.found */
export type Found = Readonly<{ baseline: string; list: readonly Candidate[] }>;

/** @hime5 fushi-desktop.candidates.find-failure */
export type FindFailure =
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
export type Sources = Readonly<{ baseline: string; songs: readonly Song[] }>;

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
