import { Array as Arr, Option, pipe } from "effect";
import type { Component, View } from "effect/ui";
import type { Html } from "effect/ui/html";

import type { RouteValue } from "#/lib/index.ts";
import type { Library, Style } from "#/library/index.ts";

import { StartView } from "./start-view.ts";
import { StyleView } from "./style-view.ts";
import type { PageServices } from "./viewed.ts";

const styleAt = (library: Library, route: RouteValue): Option.Option<Style> =>
  pipe(
    route.params,
    Option.liftPredicate((params) => "style" in params),
    Option.flatMap((params) => Arr.findFirst(library.styles, ({ id }) => id === params.style)),
  );

/** @hime5 fushi-desktop.opening.opened */
type Opened = Readonly<{ library: Library; route: RouteValue; baselines: readonly string[] }>;

/** @stability experimental */
export const Opening = <Msg>(
  html: Html.H<Msg>,
  { library, route, baselines }: Opened,
): View.Content<Msg, PageServices | Component.Shared<"StyleName">> =>
  Option.match(styleAt(library, route), {
    onNone: (): View.Content<Msg, PageServices | Component.Shared<"StyleName">> =>
      StartView(html, { library, baselines }),
    onSome: (style): View.Content<Msg, PageServices | Component.Shared<"StyleName">> =>
      StyleView(html, { library, style, route, baselines }),
  });
