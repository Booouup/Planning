/* Sauvegarde venant de Claude : les anciens identifiants sont reliés aux membres d'ici. */
import { test, expect, prepare, DATA, stored, one, rub } from "./helpers.js";

test("relier les membres d'une ancienne sauvegarde", async ({ page }) => {
  await prepare(page, { members: DATA.members }); await page.goto("/");
  const t = (id, o) => ({ id, title: id, kind: "task", items: [], due: "", done: false, ...o });
  const j = { app: "Planning", v: 1, data: {
    tasks: [t("a", { who: "old1", by: "old1", priv: false, comments: [{ by: "old2", t: "ok", at: 1 }] }), t("b", { who: "old2" }), t("c", { who: "old3" }), t("p", { priv: true, by: "old1" })],
    habits: [{ id: "h", name: "Lire", days: [], who: ["old1", "old3"] }], checks: [{ id: "h_2026-06-16_old1", habit: "h", date: "2026-06-16", uid: "old1" }, { id: "h_2026-06-16_old3", habit: "h", date: "2026-06-16", uid: "old3" }] } };
  await page.locator("#setBtn").click(); await rub(page, "data"); await page.locator("[data-act=importData]").click(); await page.locator("#impt").fill(JSON.stringify(j)); await page.locator("[data-act=importRun]").click();
  await expect(page.locator("#layer h3")).toHaveText("Qui est qui ?"); await expect(page.locator("[data-map]")).toHaveCount(3);
  await expect(page.locator("[data-map=old1]")).toHaveValue("local"); // l'auteur des éléments personnels, c'est moi
  await page.locator("[data-map=old2]").selectOption("u2"); await page.locator("[data-act=importMap]").click();
  await expect(page.locator(".toast")).toContainText("6 élément(s) restauré(s)");
  expect(await one(page, "tasks", "a")).toMatchObject({ who: "local", comments: [{ by: "u2" }] }); expect((await one(page, "tasks", "b")).who).toBe("u2"); expect((await one(page, "tasks", "c")).who).toBe("");
  expect((await one(page, "habits", "h")).who).toEqual(["local"]); expect((await stored(page, "checks")).map(c => c.id)).toEqual(["h_2026-06-16_local"]); expect(await one(page, "p:tasks", "p")).toBeTruthy();
});
