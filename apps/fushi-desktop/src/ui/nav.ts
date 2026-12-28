import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

/** @hime5 fushi-desktop.nav.target */
export type Target = Readonly<{ href: string; label: string; active: boolean }>;

const linked =
  (look: string) =>
  <Msg>(html: Html.H<Msg>, { href, label, active }: Target): View.Content<Msg> =>
    html.a
      .class(look)
      .attrs({ href, ...(active && { "aria-current": "page" }) })
      .children(label);

/** @stability experimental */
export const NavLink = linked("nav-link");

/** @stability experimental */
export const TabLink = linked("tab-link");

/** @stability experimental */
export const NavHeading = <Msg>(html: Html.H<Msg>, text: string): View.Content<Msg> =>
  html.p.class("nav-heading").children(text);
