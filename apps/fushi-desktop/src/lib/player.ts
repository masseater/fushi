import { Duration, Effect, Number as Num, Option, Schedule, Schema, Stream, pipe } from "effect";
import { Component, Subscription, UiSchema } from "effect/ui";

import { SnippetSchema, playNotes } from "./play.ts";
import type { Snippet } from "./play.ts";

/** @hime5 fushi-desktop.player.whole */
const WHOLE = 1;

/** @hime5 fushi-desktop.player.start */
const START = 0;

/** @hime5 fushi-desktop.player.tick-millis */
const TICK_MILLIS = 30;

/** @hime5 fushi-desktop.player.ticked */
const ticked = Schedule.spaced(Duration.millis(TICK_MILLIS));

/** @hime5 fushi-desktop.player.now */
const NowSchema = Schema.Struct({
  key: Schema.String,
  snippet: SnippetSchema,
  fraction: Schema.Finite,
});

/**
 * @hime5 fushi-desktop.player.message
 * @stability experimental
 */
export const PlayerMessage = UiSchema.TaggedEnum({
  ToggledClip: { key: Schema.String, snippet: SnippetSchema },
  Ticked: { fraction: Schema.Finite },
  EndedClip: {},
});

type Message = typeof PlayerMessage.Type;

const following = ({ fraction }: ReturnType<typeof playNotes>): Stream.Stream<Message> => {
  const heard = Effect.sync(() => Num.max(START, fraction()));
  const ended = Stream.succeed(PlayerMessage.EndedClip());
  return Stream.fromEffectSchedule(heard, ticked).pipe(
    Stream.takeWhile((at) => at < WHOLE),
    Stream.map((at) => PlayerMessage.Ticked({ fraction: at })),
    Stream.concat(ended),
  );
};

const sounding = (snippet: Snippet): Stream.Stream<Message> =>
  Effect.acquireRelease(
    Effect.sync(() => playNotes(snippet)),
    ({ stop }) => Effect.sync(stop),
  ).pipe(Effect.map(following), Stream.unwrap);

/**
 * @hime5 fushi-desktop.player.player
 * @stability experimental
 */
export const Player = Component.define({
  name: "Player",
  model: Schema.Struct({ turn: Schema.Int, now: Schema.Option(NowSchema) }),
  message: PlayerMessage,
  shares: { value: ({ model }) => model.now, receives: ["ToggledClip"] },
}).make({
  init: () => ({ turn: START, now: Option.none() }),
  update: {
    ToggledClip: (step, { key, snippet }) => {
      if (Option.exists(step.model.now, (now) => now.key === key)) {
        return step.evolve({ now: Option.none() });
      }
      return step.evolve({
        turn: Num.increment(step.model.turn),
        now: Option.some({ key, snippet, fraction: START }),
      });
    },
    Ticked: (step, { fraction }) =>
      step.evolve({
        now: pipe(
          step.model.now,
          Option.map((now) => ({ ...now, fraction })),
        ),
      }),
    EndedClip: (step) => step.evolve({ now: Option.none() }),
  },
  subscriptions: ({ model }) =>
    pipe(
      model.now,
      Option.map(({ snippet }) =>
        Subscription.make(
          `clip:${model.turn}`,
          Stream.suspend(() => sounding(snippet)),
        ),
      ),
      Option.toArray,
    ),
});
