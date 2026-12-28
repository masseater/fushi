import { describe, expect, it } from "@effect/vitest";
import { styleRulesSchema } from "@r_masseater/fumx-rules/habits";
import { mockIPC } from "@tauri-apps/api/mocks";
import { Array as Arr, Effect, Layer, Option, Record as Rec, Schema, pipe } from "effect";
import type { Scope } from "effect";
import { Router } from "effect/ui";
import { BrowserHost, BrowserRouter } from "effect/ui/html";
import { page, userEvent } from "vite-plus/test/browser";
import type { Locator } from "vite-plus/test/browser";

import { AppRoute } from "#/lib/index.ts";

import { App } from "./shell/index.ts";

import styles from "#/styles.css?inline";

/** @hime5 fushi-desktop.fushi-test.fake-disk */
type FakeDisk = Readonly<{
  saved: () => Option.Option<string>;
  exported: () => Option.Option<string>;
}>;

const isSaved = Schema.is(Schema.Struct({ json: Schema.String }));

/** @hime5 fushi-desktop.fushi-test.nothing */
const NOTHING = Option.getOrNull(Option.none<string>());

/** @hime5 fushi-desktop.fushi-test.handler */
type Handler = (payload: unknown) => unknown;

const fakeCommands = (): FakeDisk => {
  const disk = { library: Option.none<string>(), preset: Option.none<string>() };
  const handlers: Readonly<Record<string, Handler>> = {
    load_library: () => Option.getOrNull(disk.library),
    save_library: (payload) => {
      if (isSaved(payload)) {
        disk.library = Option.some(payload.json);
      }
      return NOTHING;
    },
    export_preset: (payload) => {
      if (isSaved(payload)) {
        disk.preset = Option.some(payload.json);
      }
      return true;
    },
    list_baselines: () => [],
  };
  mockIPC((command, payload) =>
    pipe(
      Rec.get(handlers, command),
      Option.match({
        onNone: () => {
          throw new Error(`unexpected command ${command}`);
        },
        onSome: (handler) => handler(payload),
      }),
    ),
  );
  return { saved: () => disk.library, exported: () => disk.preset };
};

/** @hime5 fushi-desktop.fushi-test.mounted */
type Mounted = Readonly<{ style: HTMLStyleElement; container: HTMLDivElement }>;

const attach: Effect.Effect<Mounted> = Effect.sync(() => {
  globalThis.location.hash = "#/";
  const style = document.createElement("style");
  style.textContent = styles;
  document.head.append(style);
  const container = document.createElement("div");
  document.body.append(container);
  return { style, container };
});

const mount: Effect.Effect<void, never, Scope.Scope> = Effect.acquireRelease(
  attach,
  ({ style, container }) =>
    Effect.sync(() => {
      container.remove();
      style.remove();
    }),
).pipe(
  Effect.flatMap(({ container }) =>
    BrowserHost.mount(App, Router.props(AppRoute), container).pipe(
      Layer.provide(BrowserRouter.layerHash({ routes: AppRoute })),
      Layer.build,
    ),
  ),
  Effect.asVoid,
);

const chord = (bass: string, pad: string): string =>
  `bar meter 4/4 tempo 120bpm {\n  bass: ${bass} 1/1\n  pad: ${pad} 1/1\n}`;

/** @hime5 fushi-desktop.fushi-test.tonic */
const TONIC = chord("C2", "[C3 E3 G3]");
/** @hime5 fushi-desktop.fushi-test.flat-seven */
const FLAT_SEVEN = chord("Bb1", "[D3 F3 Bb3]");
/** @hime5 fushi-desktop.fushi-test.four */
const FOUR = chord("F2", "[C3 F3 A3]");
/** @hime5 fushi-desktop.fushi-test.five */
const FIVE = chord("G2", "[D3 G3 B3]");

/** @hime5 fushi-desktop.fushi-test.newline */
const NEWLINE = "\n";

const songText = (title: string, bars: readonly string[]): string =>
  `song "${title}"\n\ninstrument keys sample "keys.flac" root C4\n\ntrack pad instrument keys role harmony\ntrack bass instrument keys role bass\n\n${Arr.join(bars, NEWLINE)}\n`;

const SONG_FILES: readonly File[] = [
  new File(
    [songText("夜明け", [TONIC, FLAT_SEVEN, FOUR, TONIC, FIVE, TONIC, FLAT_SEVEN, FOUR, TONIC])],
    "夜明け.fumx",
  ),
  new File(
    [songText("坂道", [TONIC, FOUR, TONIC, FIVE, TONIC, FLAT_SEVEN, FOUR, TONIC])],
    "坂道.fumx",
  ),
];

/** @hime5 fushi-desktop.fushi-test.transition */
const TRANSITION = { context: "I V I", next: "bVII" } as const;

/** @hime5 fushi-desktop.fushi-test.habit */
const HABIT = `${TRANSITION.context} → ${TRANSITION.next}`;

const decodeRules = Schema.decodeEffect(Schema.fromJsonString(styleRulesSchema()));

const act = (step: () => Promise<unknown>): Effect.Effect<unknown> => Effect.promise(step);

const visible = (locator: Readonly<Locator>): Effect.Effect<unknown> =>
  act(() => expect.element(locator).toBeVisible());

/** @hime5 fushi-desktop.fushi-test.import-songs */
const importSongs = Effect.gen(function* steps() {
  yield* act(() => userEvent.fill(page.getByRole("textbox", { name: "スタイル名" }), "歌もの"));
  yield* act(() => userEvent.click(page.getByRole("button", { name: "スタイルを追加" })));
  yield* visible(page.getByRole("heading", { name: "曲を取り込む" }));
  yield* act(() =>
    userEvent.upload(page.getByLabelText(".als・.mid・.fumx をここに置くか、選ぶ"), [
      ...SONG_FILES,
    ]),
  );
  yield* visible(page.getByRole("link", { name: "坂道" }));
});

/** @hime5 fushi-desktop.fushi-test.keep-under-new-aim */
const keepUnderNewAim = Effect.gen(function* steps() {
  yield* act(() => userEvent.click(page.getByRole("button", { name: "守る" })));
  yield* act(() =>
    userEvent.fill(page.getByRole("textbox", { name: "新しい狙いの名前" }), "解決を遅らせる"),
  );
  yield* act(() => userEvent.click(page.getByRole("button", { name: "ルールにする" })));
});

/** @hime5 fushi-desktop.fushi-test.see-rule-under-aim */
const seeRuleUnderAim = Effect.gen(function* steps() {
  yield* act(() => userEvent.click(page.getByRole("link", { name: "癖", exact: true })));
  yield* act(() => userEvent.click(page.getByRole("link", { name: "和声" }).first()));
  yield* visible(page.getByRole("heading", { name: "解決を遅らせる" }));
  yield* visible(page.getByRole("link", { name: HABIT }));
  yield* visible(page.getByText("2 曲で 2 回"));
});

const exportPreset = Effect.fnUntraced(function* steps(disk: FakeDisk) {
  yield* act(() => userEvent.click(page.getByRole("link", { name: "癖", exact: true })));
  yield* act(() =>
    userEvent.click(page.getByRole("button", { name: "fumx プリセットを書き出す" })),
  );
  yield* act(() => expect.poll(() => Option.isSome(disk.exported())).toBe(true));
  return yield* disk.exported().pipe(
    Option.getOrElse(() => ""),
    decodeRules,
  );
});

describe("fushi", () => {
  it.live("imports songs and shows their timeline", () =>
    Effect.gen(function* test() {
      fakeCommands();
      yield* mount;
      yield* importSongs;
      yield* act(() => userEvent.click(page.getByRole("link", { name: "夜明け" })));
      yield* visible(page.getByText("9 小節"));
      yield* visible(page.getByTitle("pad"));
    }),
  );

  it.live("keeps a habit as a rule under a new aim and saves it", () =>
    Effect.gen(function* test() {
      const disk = fakeCommands();
      yield* mount;
      yield* importSongs;
      yield* act(() => userEvent.click(page.getByRole("link", { name: "癖の候補を判定する" })));
      yield* visible(page.getByRole("heading", { name: HABIT }));
      yield* visible(page.getByText("2 / 2 曲"));
      yield* keepUnderNewAim;
      yield* seeRuleUnderAim;

      expect(Option.getOrElse(disk.saved(), () => "")).toContain("解決を遅らせる");
    }),
  );

  it.live("exports the kept habit as a fumx preset", () =>
    Effect.gen(function* test() {
      const disk = fakeCommands();
      yield* mount;
      yield* importSongs;
      yield* act(() => userEvent.click(page.getByRole("link", { name: "癖の候補を判定する" })));
      yield* keepUnderNewAim;
      const exported = yield* exportPreset(disk);

      expect(exported).toStrictEqual({
        name: "歌もの",
        habits: [{ habit: { type: "chord", ...TRANSITION }, kind: "keep", aim: "解決を遅らせる" }],
      });
    }),
  );
});
