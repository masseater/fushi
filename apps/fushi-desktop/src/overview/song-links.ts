import { Array as Arr, pipe } from "effect";
import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

import { LABELS } from "#/config/index.ts";
import { AppRoute } from "#/lib/index.ts";
import type { Song } from "#/library/index.ts";

const SongLink = <Msg>(html: Html.H<Msg>, { id, style, name, file }: Song): View.Content<Msg> =>
  html.li.children(
    html.a
      .class("link")
      .attr("href", AppRoute.Song.href({ params: { style, song: id } }))
      .children(name),
    html.span.class("quiet", "small").children(file),
  );

/** @stability experimental */
export const SongLinks = <Msg>(
  html: Html.H<Msg>,
  { style, songs }: Readonly<{ style: string; songs: readonly Song[] }>,
): View.Content<Msg> =>
  pipe(
    songs,
    Arr.match({
      onEmpty: () =>
        html.a
          .class("button", "button-primary", "button-large")
          .attr("href", AppRoute.Import.href({ params: { style } }))
          .children(LABELS.importSongs),
      onNonEmpty: (some) =>
        html.ul.class("song-links").children(
          pipe(
            some,
            Arr.map((song) => SongLink(html, song)),
          ),
        ),
    }),
  );
