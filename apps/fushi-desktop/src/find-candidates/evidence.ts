import { Array as Arr, Option, pipe } from "effect";
import type { Component, View } from "effect/ui";
import type { Html } from "effect/ui/html";

import type { Song } from "#/library/index.ts";

import type { Candidate } from "./candidates.ts";
import { EvidenceClip } from "./evidence-clip.ts";

/** @hime5 fushi-desktop.evidence.shown */
const SHOWN = 12;

/** @stability experimental */
export const Evidence = <Msg>(
  html: Html.H<Msg>,
  { candidate, songs }: Readonly<{ candidate: Candidate; songs: readonly Song[] }>,
): View.Content<Msg, Component.Shared<"Player">> =>
  html.div.class("evidence").children(
    pipe(
      Arr.take(candidate.evidence, SHOWN),
      Arr.flatMap((place, index) =>
        pipe(
          Arr.findFirst(songs, (song) => song.name === place.song),
          Option.map(({ id, style, name }) =>
            EvidenceClip(html, {
              key: `${id}:${index}`,
              props: { song: { id, style, name }, place },
            }),
          ),
          Option.toArray,
        ),
      ),
    ),
  );
