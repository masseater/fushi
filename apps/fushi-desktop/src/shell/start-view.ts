import { Option } from "effect";
import type { Component, Router, View } from "effect/ui";
import type { Html } from "effect/ui/html";

import type { Library } from "#/library/index.ts";
import { StylesPage } from "#/styles/index.ts";

import { TopBar } from "./bars.ts";

/** @stability experimental */
export const StartView = <Msg>(
  html: Html.H<Msg>,
  started: Readonly<{ library: Library; baselines: readonly string[] }>,
): View.Content<Msg, Component.Shared<"StyleName"> | Router.Push> => {
  const bar = TopBar(html, Option.none());
  const main = html.main.class("start").children(StylesPage(html, started));
  return html.div.class("shell").children(html.header.children(bar), main);
};
