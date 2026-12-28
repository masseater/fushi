import {
  tauriAppConfig,
  tauriAppTasks,
  tauriCargoTest,
  tauriReleaseTasks,
} from "@r_masseater/desktop-shell/vite";
import { browserTest } from "@r_masseater/msch/browser-test";
import { cargoInputs } from "@r_masseater/msch/cargo-inputs";
import { defineConfig } from "vite-plus";

/** @hime5 fushi-desktop.vite-config.crate */
const crate = {
  crate: "fushi",
  input: await cargoInputs({ directory: import.meta.dirname }),
};

export default defineConfig({
  msch: {
    dependencies: {
      "Browsers are auto-instrumented only by the official OpenTelemetry Browser SDK": {
        use: ["instrumentation"],
      },
    },
  },
  ...tauriAppConfig({ devPort: 1470 }),
  ...browserTest({ width: 1280, height: 820 }),
  run: {
    tasks: {
      ...tauriAppTasks(),
      "cargo-test": tauriCargoTest(crate),
      verify: { command: [], dependsOn: ["screen"] },
      ...tauriReleaseTasks(),
    },
  },
});
