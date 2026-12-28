import { startScreenTelemetry } from "@r_masseater/desktop-shell/telemetry";
import { Effect, Layer } from "effect";
import { Router } from "effect/ui";
import { BrowserHost, BrowserRouter } from "effect/ui/html";

import { AppRoute } from "#/lib/index.ts";

import { App } from "./shell/index.ts";

startScreenTelemetry("fushi-screen");

/** @hime5 fushi-desktop.main.root */
const root = document.querySelector("#root");

if (root !== null) {
  BrowserHost.mount(App, Router.props(AppRoute), root).pipe(
    Layer.provide(
      BrowserRouter.layerHash({
        routes: AppRoute,
        scroll: false,
        focus: false,
        announce: false,
        restore: false,
      }),
    ),
    Layer.launch,
    Effect.runFork,
  );
}
