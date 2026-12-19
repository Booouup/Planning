/* Fenêtre « Nouveautés ». */
import fs from "node:fs";
import { test, expect, prepare, rub } from "./helpers.js";
import { NOVELTIES } from "../src/core/novelties.js";

const read = f => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8");
const VERSION = JSON.parse(read("package.json")).version;
const title = page => page.locator("#layer #mh", { hasText: "Nouveautés" });
const versions = page => page.locator("#layer .vs h4").allTextContents();
const memo = page => page.evaluate(() => localStorage.getItem("planning:news"));
// Laisse passer le délai d'affichage (2,5 s).
const wait = async page => { await expect(page.locator("#view")).toContainText("Bonjour"); await page.clock.runFor(3000); };
// prepare() marque les nouveautés comme vues : on remplace cette valeur, une seule fois, par l'état voulu.
const state = (page, value) => page.addInitScript(v => {
  if (sessionStorage.getItem("st")) return; sessionStorage.setItem("st", "1");
  if (v === null) localStorage.removeItem("planning:news"); else localStorage.setItem("planning:news", v);
}, value);

test("la version actuelle a son entrée, et les numéros concordent", () => {
  expect(NOVELTIES[0].v).toBe(VERSION);
  expect(read("src-tauri/Cargo.toml")).toContain(`version = "${VERSION}"`);
});

test("mise à jour depuis une ancienne version : seulement ce qui est plus récent", async ({ page }) => {
  await prepare(page); await state(page, "0.3.11"); await page.goto("/"); await wait(page);
  await expect(title(page)).toBeVisible();
  expect(await versions(page)).toEqual(NOVELTIES.filter(n => n.v !== "0.3.11").map(n => "Version " + n.v));
});

test("utilisateur existant sans version mémorisée, puis deuxième ouverture", async ({ page }) => {
  await prepare(page, undefined, { "planning:lastSeen": "0.3.11" }); await state(page, null);
  await page.goto("/"); await wait(page);
  expect(await versions(page)).toEqual(NOVELTIES.map(n => "Version " + n.v));
  expect(await memo(page)).toBe(VERSION);
  await page.reload(); await wait(page);
  await expect(title(page)).toHaveCount(0);
});

test("première installation : rien, même à la deuxième ouverture", async ({ page }) => {
  await page.goto("/");
  await expect.poll(() => memo(page)).toBe(VERSION);
  await page.reload(); await page.waitForTimeout(3500);
  await expect(title(page)).toHaveCount(0);
});

test("Réglages : « Voir les nouveautés »", async ({ page }) => {
  await prepare(page); await page.goto("/");
  await page.locator("#setBtn").click(); await rub(page, "data");
  await page.getByRole("button", { name: "Voir les nouveautés" }).click();
  await expect(title(page)).toBeVisible();
});
