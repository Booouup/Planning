/* Application installable et hors ligne. Chaque test a son propre petit serveur, que l'on peut vraiment arrêter. */
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

const DIST = path.join(os.tmpdir(), "planning-build", "local");
import { test as base, expect, prepare, stored, row, save, rub, qopen } from "./helpers.js";

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };
const test = base.extend({
  site: async ({}, use) => {
    const edit = {}; // contenu modifié pour simuler une nouvelle version
    const server = http.createServer((q, r) => {
      const p = new URL(q.url, "http://x").pathname, f = p === "/" ? "index.html" : decodeURIComponent(p.slice(1)), full = path.join(DIST, f);
      if (!fs.existsSync(full)) { r.writeHead(404).end(); return; }
      let b = fs.readFileSync(full); if (edit[f]) b = edit[f](b.toString());
      r.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "text/plain", "Cache-Control": "no-cache" }).end(b);
    });
    await new Promise(ok => server.listen(0, "127.0.0.1", ok));
    const stop = () => new Promise(ok => { server.close(ok); server.closeAllConnections(); });
    await use({ url: `http://127.0.0.1:${server.address().port}/`, edit, stop });
    if (server.listening) await stop();
  },
});
const ready = page => page.waitForFunction(() => !!navigator.serviceWorker.controller);

test("s'ouvre et fonctionne serveur arrêté, données et polices comprises", async ({ page, site }) => {
  await prepare(page); await page.goto(site.url); await ready(page);
  await site.stop();
  await expect(fetch(site.url)).rejects.toThrow(); // le serveur est bien injoignable
  await page.context().setOffline(true);
  await page.reload(); await expect(page.locator("#view")).toContainText("Bonjour Alice");
  await qopen(page); await page.locator("#qa").fill("Acheter du sel demain"); await page.locator("#qa").press("Enter");
  await page.reload(); await page.locator('#nav [data-v=tasks]').click(); await expect(page.locator("#view")).toContainText("Acheter du sel");
  await row(page, "t1").locator(".chk").click(); expect((await stored(page, "tasks")).find(t => t.id === "t1").done).toBe(true);
  const f = await page.evaluate(async () => { const l = await Promise.all(["400 16px Geist", "600 16px Geist", "400 16px 'Instrument Serif'", "italic 400 16px 'Instrument Serif'"].map(x => document.fonts.load(x))); return l.map(x => x.length); });
  expect(f).toEqual([1, 1, 1, 1]);
});

test("aucun appel à un site extérieur", async ({ page, site }) => {
  const ext = []; page.on("request", r => { if (/^http/.test(r.url()) && !r.url().startsWith(site.url)) ext.push(r.url()); });
  await prepare(page); await page.goto(site.url); await ready(page); await page.locator("#setBtn").click();
  expect(ext).toEqual([]);
});

test("reconnue comme installable par le navigateur", async ({ page, site }) => {
  await prepare(page); await page.goto(site.url); await ready(page);
  const c = await page.context().newCDPSession(page);
  const m = await c.send("Page.getAppManifest"); expect(m.errors).toEqual([]); expect(JSON.parse(m.data).name).toBe("Planning");
  const e = (await c.send("Page.getInstallabilityErrors")).installabilityErrors.map(x => x.errorId).filter(x => x !== "in-incognito");
  expect(e).toEqual([]);
});

test("nouvelle version : annoncée, puis affichée à l'ouverture suivante", async ({ page, site }) => {
  await prepare(page); await page.goto(site.url); await ready(page); await page.reload();
  site.edit["index.html"] = s => s.replace("<title>Planning", "<title>Planning v2");
  site.edit["sw.js"] = s => s.replace(/"planning-\w+"/, '"planning-v2"');
  await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
  await expect(page.locator(".toast")).toContainText("Planning a été mis à jour");
  await page.reload(); await expect(page).toHaveTitle("Planning v2"); await expect(page.locator("#view")).toContainText("Bonjour Alice");
  expect(await page.evaluate(() => caches.keys())).toEqual(["planning-v2"]);
});

test("bouton Installer : menu de gauche et Réglages", async ({ page, site }) => {
  await prepare(page); await page.goto(site.url); await page.locator("#setBtn").click(); await rub(page, "behav");
  await page.evaluate(() => { const e = new Event("beforeinstallprompt", { cancelable: true }); e.prompt = async () => { window.asked = (window.asked || 0) + 1; }; dispatchEvent(e); });
  await expect(page.locator("#inst")).toBeVisible(); await page.locator("#appsec [data-act=install]").click();
  expect(await page.evaluate(() => window.asked)).toBe(1); await expect(page.locator("#inst")).toBeHidden();
});

test("iPhone : mode d'emploi pour l'écran d'accueil", async ({ browser, site }) => {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1" });
  const page = await c.newPage(); await prepare(page); await page.goto(site.url); await page.locator("#tabbar [data-v=settings]").click(); await rub(page, "behav");
  await page.locator("#appsec [data-act=install]").click(); await expect(page.locator("#layer")).toContainText("Sur l'écran d'accueil"); await save(page); await c.close();
});

test("rappels en notifications du système et badge", async ({ page, site }) => {
  await prepare(page);
  await page.addInitScript(() => {
    window.shown = []; window.badge = null; let p = "default";
    window.Notification = class { static get permission() { return p; } static async requestPermission() { return (p = "granted"); } };
    ServiceWorkerRegistration.prototype.showNotification = async (t, o) => { window.shown.push(t + " | " + o.body); };
    navigator.setAppBadge = async n => { window.badge = n; }; navigator.clearAppBadge = async () => { window.badge = 0; };
  });
  await page.goto(site.url); await ready(page);
  await expect.poll(() => page.evaluate(() => window.badge)).toBe(2); // t1 et t5 ; t2 est pour Bruno
  await page.locator("#setBtn").click(); await rub(page, "behav"); await page.locator("#appsec [data-act=remind]").click();
  await expect(page.locator("#appsec")).toContainText("Rappels activés"); await expect(page.locator("#rem")).toBeHidden();
  await page.clock.runFor(4 * 3600e3 + 60e3);
  await expect.poll(() => page.evaluate(() => window.shown)).toEqual(["Planning | À faire : Appeler le plombier maintenant"]);
});

test("couleur de la barre du système selon le thème", async ({ page, site }) => {
  await prepare(page); await page.goto(site.url); const m = page.locator('meta[name="theme-color"]');
  await expect(m).toHaveAttribute("content", "#F1F2F4"); await page.locator("[data-act=theme]").click(); await expect(m).toHaveAttribute("content", "#0B0C0F");
});
