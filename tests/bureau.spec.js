/* Application de bureau : les écrans, avec une fausse partie native et les mêmes restrictions de sécurité (CSP). */
import fs from "node:fs";
import { test, expect, prepare, rub } from "./helpers.js";

const CSP = JSON.parse(fs.readFileSync("src-tauri/tauri.conf.json", "utf8")).app.security.csp;

async function open(page, opts = {}) {
  const blocked = []; page.on("console", m => { if (/Content Security Policy/i.test(m.text())) blocked.push(m.text()); });
  await prepare(page);
  await page.addInitScript(o => {
    window.calls = []; let auto = false;
    window.__TAURI__ = { core: { invoke: async (n, a) => {
      window.calls.push([n, a]);
      if (n === "autostart") { if (a.on !== null) auto = a.on; return auto; }
      if (n === "update_check") return o.update || null;
      if (n === "save_backup") return a.name;
    } } };
  }, opts);
  await page.route(u => u.pathname === "/", async r => { const s = await r.fetch(); await r.fulfill({ response: s, headers: { ...s.headers(), "content-security-policy": CSP } }); });
  await page.goto("/"); await expect(page.locator("#view")).toContainText("Bonjour Alice");
  return blocked;
}
const last = (page, n) => page.evaluate(n => (window.calls.filter(c => c[0] === n).pop() || [])[1], n);

test("rappels confiés à l'application, une seule fois, puis retirés quand la tâche est faite", async ({ page }) => {
  const blocked = await open(page);
  await expect.poll(async () => (await last(page, "schedule"))?.list.map(r => r.body)).toContain("À faire : Appeler le plombier");
  const r = (await last(page, "schedule")).list.find(x => /plombier/.test(x.body)); expect(r.at).toBe(r.target); expect(r.key).toContain("t1");
  await page.locator("#nav [data-v=tasks]").click(); await page.locator('.row.it[data-id="t1"] .chk').click();
  await expect.poll(async () => (await last(page, "schedule")).list.some(x => /plombier/.test(x.body))).toBe(false);
  await expect.poll(() => last(page, "set_badge")).toEqual({ count: 1 });
  expect(await page.evaluate(() => navigator.serviceWorker.getRegistrations().then(l => l.length))).toBe(0);
  expect(blocked).toEqual([]);
});

test("réglages : démarrage avec l'ordinateur, mise à jour, pas de bouton Installer", async ({ page }) => {
  await open(page, { update: "0.2.0" }); await expect(page.locator(".toast")).toContainText("0.2.0");
  await expect(page.locator("#inst")).toBeHidden(); await expect(page.locator("#rem")).toBeHidden();
  await page.locator("#setBtn").click(); await rub(page, "behav"); const s = page.locator("#appsec"), sw = s.locator("[data-act=deskAuto] .sw2");
  await expect(sw).toHaveAttribute("aria-checked", "false"); await s.locator("[data-act=deskAuto]").click(); await expect(sw).toHaveAttribute("aria-checked", "true");
  expect(await last(page, "autostart")).toEqual({ on: true });
  await s.locator("[data-act=deskUpdate]").click(); await expect.poll(() => page.evaluate(() => window.calls.some(c => c[0] === "update_install"))).toBe(true);
});

test("sauvegarde enregistrée dans Téléchargements ; dictée : mode d'emploi", async ({ page }) => {
  await open(page); await page.locator("#mic").click(); await expect(page.locator(".toast").last()).toContainText("Windows + H");
  await page.locator("#setBtn").click(); await rub(page, "data"); await page.locator("[data-act=exportData]").click(); await expect(page.locator(".toast").last()).toContainText("Téléchargements");
  const a = await last(page, "save_backup"); expect(a.name).toMatch(/^planning-sauvegarde-.*\.json$/); expect(JSON.parse(a.content).app).toBe("Planning");
});
