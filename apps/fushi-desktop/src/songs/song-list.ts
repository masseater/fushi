import { Array as Arr, Option, String as Str, pipe } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { LABELS } from "#/config/index.ts";
import { AppRoute } from "#/lib/index.ts";
import { songsOf } from "#/library/index.ts";
import type { Library, Song, Style } from "#/library/index.ts";
import { NavLink, Title } from "#/ui/index.ts";

/** @hime5 fushi-desktop.song-list.start */
const START = 0;

/** @hime5 fushi-desktop.song-list.day */
const DAY = 10;

const hrefOf = ({ id, style }: Song): string => AppRoute.Song.href({ params: { style, song: id } });

const SongRow = <Msg>(html: Html.H<Msg>, song: Song): View.Content<Msg> =>
  html.li.children(
    html.a.class("link").attr("href", hrefOf(song)).children(song.name),
    html.span.class("quiet", "small", "digits").children(Str.slice(START, DAY)(song.imported)),
  );

/** @stability experimental */
export const SongList = <Msg>(html: Html.H<Msg>, songs: readonly Song[]): View.Content<Msg> => {
  const rows = pipe(
    songs,
    Arr.map((song) => SongRow(html, song)),
  );
  return html.div
    .class("stack")
    .children(Title(html, LABELS.songs), html.ul.class("song-list").children(rows));
};

/** @stability experimental */
export const SongsNav = <Msg>(
  html: Html.H<Msg>,
  {
    library,
    style,
    song,
  }: Readonly<{ library: Library; style: Style; song: Option.Option<string> }>,
): readonly View.Content<Msg>[] =>
  pipe(
    songsOf(library)(style.id),
    Arr.map((each) =>
      NavLink(html, {
        href: hrefOf(each),
        label: each.name,
        active: Option.contains(song, each.id),
      }),
    ),
  );
