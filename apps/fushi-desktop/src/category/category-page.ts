import { Array as Arr, Option, Schema, pipe } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Component } from "effect/ui";
import type { View } from "effect/ui";
import { Html } from "effect/ui/html";

import { CategorySchema, LABELS } from "#/config/index.ts";
import { findingHabits, habitsFound } from "#/find-candidates/index.ts";
import { AppRoute } from "#/lib/index.ts";
import { LibrarySchema, StyleSchema, aimsOf, judgmentsIn, songsOf } from "#/library/index.ts";
import type { Aim, Library } from "#/library/index.ts";
import { Fact, Subtitle, Title, STATELESS, UNCHANGING } from "#/ui/index.ts";

import { RuleItem } from "./rule-item.ts";
import type { Seen } from "./rule-item.ts";

const AimSection = <Msg>(
  html: Html.H<Msg>,
  { library, aim, seen }: Readonly<{ library: Library; aim: Aim; seen: Seen }>,
): View.Content<Msg, Component.Shared<"Player">> =>
  html.section.class("stack").children(
    Subtitle(html, aim.name),
    ...pipe(
      judgmentsIn(library)(aim.id),
      Arr.map((judgment) => RuleItem(html, { judgment, seen })),
    ),
  );

/** @stability experimental */
export const CategoryPage = Html.component({
  name: "CategoryPage",
  props: Schema.Struct({ library: LibrarySchema, style: StyleSchema, category: CategorySchema }),
  ...STATELESS,
  queries: { found: habitsFound },
})
  .make({
    ...UNCHANGING,
    view: (html) => {
      const { library, style, category } = html.props;
      const candidates = pipe(
        AsyncResult.value(html.queries.found),
        Option.match({ onNone: () => [], onSome: ({ list }) => list }),
      );
      const seen = { candidates, songs: songsOf(library)(style.id) };
      const facts = pipe(
        category.views,
        Arr.map((view) => Fact(html, view)),
      );
      return html.div.class("stack").children(
        html.a
          .class("quiet", "small")
          .attr("href", AppRoute.Overview.href({ params: { style: style.id } }))
          .children(style.name),
        Title(html, category.name),
        ...pipe(
          aimsOf(library)({ style: style.id, category: category.id }),
          Arr.map((aim) => AimSection(html, { library, aim, seen })),
        ),
        Subtitle(html, LABELS.views),
        html.div.class("facts").children(facts),
      );
    },
  })
  .pipe(Component.provide(findingHabits));
