import { Cause, Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Component, Router, UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";

import { AppRoute } from "#/lib/index.ts";
import { ListBaselines, LoadLibrary } from "#/library/index.ts";
import { Failure } from "#/ui/index.ts";

import { Opening } from "./opening.ts";
import { PROVIDERS } from "./providers.ts";

/** @hime5 fushi-desktop.app.message */
const AppMessage = UiSchema.TaggedEnum({ ChangedRoute: { route: AppRoute } });

/** @stability experimental */
export const App = Html.component({
  name: "App",
  props: Schema.Struct({ route: AppRoute }),
  model: Schema.Struct({ route: AppRoute }),
  message: AppMessage,
  queries: {
    library: { query: LoadLibrary, args: () => ({}) },
    baselines: { query: ListBaselines, args: () => ({}) },
  },
})
  .make({
    init: ({ props }) => ({ route: props.route }),
    update: { ChangedRoute: (step, { route }) => step.evolve({ route }) },
    subscriptions: ({ model }) => [
      Router.subscription(AppRoute, model.route, (route) => AppMessage.ChangedRoute({ route })),
    ],
    view: (html, { route }) => {
      const baselines = AsyncResult.getOrElse(html.queries.baselines, () => []);
      return AsyncResult.match(html.queries.library, {
        onInitial: () => html.div,
        onFailure: ({ cause }) => Failure(html, Cause.pretty(cause)),
        onSuccess: ({ value: library }) => Opening(html, { library, route, baselines }),
      });
    },
  })
  .pipe(Component.provide(PROVIDERS));
