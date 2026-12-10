import { RegistryProvider } from "@effect/atom-react";
import { startScreenTelemetry } from "@r_masseater/masseater-utils/desktop-shell/telemetry";
import { followColorScheme } from "@r_masseater/masseater-utils/ui/color-scheme";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { App } from "./shell/index.ts";

startScreenTelemetry("fushi-screen");

followColorScheme();

/** @hime5 fushi-desktop.main.root */
const root = document.querySelector("#root");

if (root !== null) {
  createRoot(root).render(
    <StrictMode>
      <RegistryProvider>
        <App />
      </RegistryProvider>
    </StrictMode>,
  );
}
