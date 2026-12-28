import { Option, Schema, pipe } from "effect";
import { Route } from "effect/ui";

/** @hime5 fushi-desktop.routes.in-style */
const inStyle = { style: Schema.String };

/** @hime5 fushi-desktop.routes.overview */
const overview = Route.make("/:style", { params: inStyle });

/**
 * @hime5 fushi-desktop.routes.app-route
 * @stability experimental
 */
export const AppRoute = Route.union(
  {
    Styles: Route.make("/"),
    Overview: overview,
    Category: Route.make("/:style/category/:category", {
      params: { ...inStyle, category: Schema.String },
    }),
    Judge: Route.make("/:style/judge", { params: inStyle }),
    Habit: Route.make("/:style/judge/:habit", { params: { ...inStyle, habit: Schema.String } }),
    Songs: Route.make("/:style/songs", { params: inStyle }),
    Song: Route.make("/:style/songs/:song", { params: { ...inStyle, song: Schema.String } }),
    Import: Route.make("/:style/import", { params: inStyle }),
    Unknown: Route.make("/*"),
  },
  Route.redirect("/:style/*", ({ style }) => ({
    _tag: "Overview",
    params: { style },
    search: {},
  })),
);

/** @stability experimental */
export type RouteValue = typeof AppRoute.Type;

/** @stability experimental */
export const habitAt = (route: RouteValue): Option.Option<string> =>
  pipe(
    route,
    Option.liftPredicate(AppRoute.guards.Habit),
    Option.map(({ params }) => params.habit),
  );

/** @stability experimental */
export const songAt = (route: RouteValue): Option.Option<string> =>
  pipe(
    route,
    Option.liftPredicate(AppRoute.guards.Song),
    Option.map(({ params }) => params.song),
  );
