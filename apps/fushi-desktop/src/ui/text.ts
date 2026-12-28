import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";
import { CircleAlert } from "lucide";

import { VERDICT_LABELS } from "#/config/index.ts";
import type { Verdict } from "#/config/index.ts";

import { Icon } from "./icon.ts";

/** @stability experimental */
export const Title = <Msg>(html: Html.H<Msg>, text: string): View.Content<Msg> =>
  html.h1.class("title").children(text);

/** @stability experimental */
export const Subtitle = <Msg>(html: Html.H<Msg>, text: string): View.Content<Msg> =>
  html.h2.class("subtitle").children(text);

/** @stability experimental */
export const Fact = <Msg>(html: Html.H<Msg>, text: string): View.Content<Msg> =>
  html.span.class("fact").children(text);

/** @stability experimental */
export const VerdictChip = <Msg>(html: Html.H<Msg>, verdict: Verdict): View.Content<Msg> =>
  html.span.class("verdict").attr("data-verdict", verdict).children(VERDICT_LABELS[verdict]);

/** @stability experimental */
export const Failure = <Msg>(html: Html.H<Msg>, message: string): View.Content<Msg> =>
  html.p.class("failure").children(Icon(html, CircleAlert), message);
