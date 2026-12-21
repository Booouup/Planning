import os from "node:os";
import path from "node:path";
import { defineConfig } from "@playwright/test";

const OLD = "http://localhost:4174", NEW = "http://localhost:4173", EMU = "http://localhost:4175";
const build = n => path.join(os.tmpdir(), "planning-build", n);
const serve = (dir, port) => ({ command: `npx vite preview --outDir "${dir}" --port ${port} --strictPort --bypass-lock`, url: `http://localhost:${port}`, reuseExistingServer: false });

export default defineConfig({
  testDir: "tests",
  // Fichiers temporaires hors du projet, pour que OneDrive ne les synchronise pas.
  outputDir: path.join(os.tmpdir(), "planning-tests"),
  fullyParallel: true,
  reporter: [["list"]],
  use: {
    // Edge est déjà présent sur Windows : aucun navigateur à télécharger.
    channel: process.env.CI ? undefined : "msedge",
    viewport: { width: 1280, height: 900 },
    locale: "fr-FR",
    timezoneId: "Europe/Paris",
    trace: "retain-on-failure",
  },
  // Les parcours sont joués sur la version d'origine et sur la nouvelle ; « foyer » utilise le simulateur Firebase.
  projects: [
    { name: "origine", testMatch: /parcours/, use: { baseURL: OLD } },
    { name: "nouvelle", testMatch: /parcours|defilement|pwa|import|bureau|mobile|nouveautes|debordement/, use: { baseURL: NEW } },
    { name: "equivalence", testMatch: /equivalence/, metadata: { OLD, NEW } },
    { name: "foyer", testMatch: /foyer|regles/, timeout: 90000, expect: { timeout: 20000 }, use: { baseURL: EMU } },
  ],
  webServer: [serve(build("local"), 4173), serve("reference", 4174), serve(build("emu"), 4175)],
});
