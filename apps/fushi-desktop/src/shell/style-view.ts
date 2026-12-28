import { Option } from "effect";
import type { Html } from "effect/ui/html";

import { StyleTabs, TopBar } from "./bars.ts";
import { SideNav } from "./side-nav.ts";
import { StylePage } from "./style-page.ts";
import type { Drawn, Viewed } from "./viewed.ts";

/** @stability experimental */
export const StyleView = <Msg>(html: Html.H<Msg>, viewed: Viewed): Drawn<Msg> => {
  const bar = TopBar(html, Option.some(viewed.style));
  const columns = html.div
    .class("columns")
    .children(
      html.nav.children(SideNav(html, viewed)),
      html.main.children(StylePage(html, viewed)),
    );
  return html.div
    .class("shell")
    .children(html.header.children(bar, StyleTabs(html, viewed)), columns);
};
