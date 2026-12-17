/* Défaut de la version d'origine, corrigé dans la nouvelle : on doit pouvoir atteindre le bas des pages. */
import { test, expect, prepare } from "./helpers.js";

for (const [name, viewport] of [["ordinateur", { width: 1280, height: 600 }], ["téléphone", { width: 390, height: 700 }]])
  test("défiler jusqu'en bas des réglages : " + name, async ({ page }) => {
    await page.setViewportSize(viewport); await prepare(page); await page.goto("/");
    if (name === "ordinateur") await page.locator("#setBtn").click(); else { await page.locator("#tabbar [data-v=settings]").click() }
    await page.mouse.move(viewport.width / 2, 350); await page.mouse.wheel(0, 5000);
    await expect(page.locator("#view > p").last()).toBeInViewport();
    if (name === "ordinateur") {
      await page.mouse.move(100, 300); await page.mouse.wheel(0, 5000);
      await expect(page.locator(".side [data-act=theme]")).toBeInViewport();
    }
  });
