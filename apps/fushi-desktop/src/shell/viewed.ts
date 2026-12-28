import type { Component, Router, View } from "effect/ui";

import type { RouteValue } from "#/lib/index.ts";
import type { Library, Style } from "#/library/index.ts";

/**
 * @hime5 fushi-desktop.viewed.viewed
 * @stability experimental
 */
export type Viewed = Readonly<{
  library: Library;
  style: Style;
  route: RouteValue;
  baselines: readonly string[];
}>;

/**
 * @hime5 fushi-desktop.viewed.page-services
 * @stability experimental
 */
export type PageServices =
  | Component.Shared<"Player">
  | Component.Shared<"Drafts">
  | Component.Shared<"Imports">
  | Router.Push;

/** @stability experimental */
export type Drawn<Msg> = View.Content<Msg, PageServices>;
