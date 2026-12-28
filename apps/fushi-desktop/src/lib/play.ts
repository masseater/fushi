import { Array as Arr, Schema, pipe } from "effect";

/** @hime5 fushi-desktop.play.snippet-note */
const SnippetNoteSchema = Schema.Struct({
  start: Schema.Finite,
  length: Schema.Finite,
  midi: Schema.Finite,
});

export type SnippetNote = typeof SnippetNoteSchema.Type;

/** @hime5 fushi-desktop.play.snippet */
export const SnippetSchema = Schema.Struct({
  notes: Schema.Array(SnippetNoteSchema),
  bpm: Schema.Finite,
});

export type Snippet = typeof SnippetSchema.Type;

/** @hime5 fushi-desktop.play.playing */
export type Playing = Readonly<{ fraction: () => number; stop: () => void }>;

/** @hime5 fushi-desktop.play.a4 */
const A4 = 69;
/** @hime5 fushi-desktop.play.a4-hz */
const A4_HZ = 440;
/** @hime5 fushi-desktop.play.octave */
const OCTAVE = 2;
/** @hime5 fushi-desktop.play.semitones */
const SEMITONES = 12;
/** @hime5 fushi-desktop.play.seconds-per-minute */
const SECONDS_PER_MINUTE = 60;
/** @hime5 fushi-desktop.play.lead */
const LEAD = 0.05;
/** @hime5 fushi-desktop.play.attack */
const ATTACK = 0.02;
/** @hime5 fushi-desktop.play.release */
const RELEASE = 0.06;
/** @hime5 fushi-desktop.play.level */
const LEVEL = 0.12;
/** @hime5 fushi-desktop.play.silent */
const SILENT = 0;

/** @hime5 fushi-desktop.play.context */
const context = new AudioContext();

const hertzOf = (midi: number): number => A4_HZ * OCTAVE ** ((midi - A4) / SEMITONES);

/** @hime5 fushi-desktop.play.span */
type Span = Readonly<{ start: number; end: number }>;

const envelope = ({ start, end }: Span): GainNode => {
  const gain = new GainNode(context, { gain: SILENT });
  gain.gain.linearRampToValueAtTime(LEVEL, start + ATTACK);
  gain.gain.setValueAtTime(LEVEL, end - RELEASE);
  gain.gain.linearRampToValueAtTime(SILENT, end);
  gain.connect(context.destination);
  return gain;
};

/** @hime5 fushi-desktop.play.voice */
type Voice = Readonly<{ note: SnippetNote; at: number; perBeat: number }>;

const voiced = ({ note, at, perBeat }: Voice): OscillatorNode => {
  const start = at + note.start * perBeat;
  const end = start + Math.max(note.length * perBeat, ATTACK + RELEASE);
  const oscillator = new OscillatorNode(context, {
    type: "triangle",
    frequency: hertzOf(note.midi),
  });
  oscillator.connect(envelope({ start, end }));
  oscillator.start(start);
  oscillator.stop(end + ATTACK);
  return oscillator;
};

const beatsOf = (snippet: Snippet): number =>
  Math.max(
    SILENT,
    ...pipe(
      snippet.notes,
      Arr.map((note) => note.start + note.length),
    ),
  );

export const playNotes = (snippet: Snippet): Playing => {
  const perBeat = SECONDS_PER_MINUTE / snippet.bpm;
  const at = context.currentTime + LEAD;
  const seconds = beatsOf(snippet) * perBeat;
  const voices = pipe(
    snippet.notes,
    Arr.map((note) => voiced({ note, at, perBeat })),
  );
  return {
    fraction: () => (context.currentTime - at) / seconds,
    stop: (): void => {
      for (const voice of voices) {
        voice.stop();
      }
    },
  };
};
