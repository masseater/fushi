import { Array as Arr, Option, pipe } from "effect";
import type { Router, View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { songsOf } from "#/library/index.ts";
import type { Library, Style } from "#/library/index.ts";

import { SongList } from "./song-list.ts";
import { SongPage } from "./song-page.ts";

/** @stability experimental */
export const SongsPage = <Msg>(
  html: Html.H<Msg>,
  {
    library,
    style,
    song,
  }: Readonly<{ library: Library; style: Style; song: Option.Option<string> }>,
): View.Content<Msg, Router.Push> => {
  const songs = songsOf(library)(style.id);
  return pipe(
    song,
    Option.flatMap((id) => Arr.findFirst(songs, (each) => each.id === id)),
    Option.match({
      onNone: (): View.Content<Msg, Router.Push> => SongList(html, songs),
      onSome: (found): View.Content<Msg, Router.Push> =>
        SongPage(html, { key: found.id, props: { song: found } }),
    }),
  );
};
