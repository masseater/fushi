import { Array as Arr, pipe } from "effect";
import type { Component, Router, View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { LABELS } from "#/config/index.ts";
import { AppRoute } from "#/lib/index.ts";
import type { Library, Style } from "#/library/index.ts";
import { AddStyleForm } from "#/styles/add-style/index.ts";
import { Title } from "#/ui/index.ts";

const StyleCard = <Msg>(html: Html.H<Msg>, { id, name }: Style): View.Content<Msg> =>
  html.a
    .class("style-card")
    .attr("href", AppRoute.Overview.href({ params: { style: id } }))
    .children(name);

/** @stability experimental */
export const StylesPage = <Msg>(
  html: Html.H<Msg>,
  { library, baselines }: Readonly<{ library: Library; baselines: readonly string[] }>,
): View.Content<Msg, Component.Shared<"StyleName"> | Router.Push> => {
  const cards = pipe(
    library.styles,
    Arr.map((style) => StyleCard(html, style)),
  );
  const add = AddStyleForm(html, { props: { baselines } });
  return html.div
    .class("styles")
    .children(
      Title(html, LABELS.chooseStyle),
      html.div.class("style-cards").children(...cards, add),
    );
};
