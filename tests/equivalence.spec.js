/* MIS EN VEILLE le 17 décembre 2026 : l'apparence et la navigation ont été changées volontairement (onglet Tâches unique, fiche en lecture seule, bulles). La comparaison écran par écran avec reference/index.html ne peut plus réussir. À refaire sur la nouvelle référence si besoin. */
/* Compare écran par écran la version d'origine et la nouvelle : même HTML, même image (la correction du défilement est aussi appliquée à l'original). */
import fs from "node:fs";
import { test, expect, prepare, DATA } from "./helpers.js";

const FIX = fs.readFileSync(new URL("../src/styles/corrections.css", import.meta.url), "utf8");
const VIEWS = ["today", "tasks", "prio", "cats", "themes", "cal", "week", "habits", "fam", "settings", "theme", "form", "search"];
const EISENHOWER = { 1: ["Urgent et important", "Faire"], 2: ["Important mais pas urgent", "Planifier"], 3: ["Urgent mais pas important", "Déléguer"], 4: ["Ni urgent ni important", "Éliminer"] };
const SIZES = { ordinateur: { width: 1280, height: 900 }, telephone: { width: 390, height: 844 } };

async function shot(browser, url, size, mode, view) {
  const ctx = await browser.newContext({ viewport: size, locale: "fr-FR", timezoneId: "Europe/Paris", reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await prepare(page, { ...DATA, "p:prefs": [{ id: "main", showDone: true }] }, { "foyer:theme": mode });
  await page.goto(url);
  await page.addStyleTag({ content: FIX });
  await expect(page.locator("#view .h1")).toBeVisible();
  // Déclenche l'action comme le ferait un clic, sur ordinateur comme sur téléphone.
  const act = (a, d = {}) => page.evaluate(([a, d]) => {
    const b = document.createElement("button"); b.dataset.act = a; Object.assign(b.dataset, d);
    document.body.appendChild(b); b.click(); b.remove();
  }, [a, d]);
  if (view === "week") { await act("nav", { v: "cal" }); await act("calMode", { v: "week" }); }
  else if (view === "theme") await act("themeOpen", { id: "th1" });
  else if (view === "form") await act("openTask", { id: "t2" });
  else if (view === "search") { await act("search"); await page.locator("#sq").fill("a"); }
  else await act("nav", { v: view });
  await page.evaluate(() => { document.activeElement?.blur(); return document.fonts.ready; });
  // Ajouts des étapes 2 et 3 (installation, rappels, invitations) : testés à part.
  await page.evaluate(() => { document.querySelector("#appsec")?.remove(); const fam = document.querySelector("#famsec") || (document.querySelector("#view .mem") && document.querySelector("#view > .sec:last-child")); if (fam) fam.remove(); for (const s of ["#inst", "#rem"]) { const b = document.querySelector(s); b.hidden = true; b.innerHTML = ""; } });
  // Changements demandés : appliqués aussi à l'original avant de comparer.
  await page.evaluate(n => document.querySelectorAll('#view .q').forEach(q => { const [b, s] = n[q.dataset.q]; q.querySelector('header b').textContent = b; q.querySelector('header small').textContent = s; }), EISENHOWER);
  await page.addStyleTag({ content: '.opts .sw[aria-pressed="true"]{background:var(--c);border-color:var(--panel)}' });
  // Les cartes de thèmes affichent maintenant leur contenu : le reste de la carte doit être identique.
  await page.evaluate(() => document.querySelectorAll('#view .tc').forEach(c => { c.querySelector('.tcb')?.remove(); if (c.tagName === 'BUTTON') { c.removeAttribute('type'); c.outerHTML = c.outerHTML.replace(/^<button /, '<div role="button" tabindex="0" ').replace(/<\/button>$/, '</div>'); } }));
  await page.evaluate(() => document.querySelectorAll('#view [data-act=shop], #view .prog, #view .tcadd').forEach(b => b.remove()));
  const html = await page.evaluate(() => [".app", "#tabbar", "#layer"].map(s => document.querySelector(s).outerHTML).join("\n"));
  const png = await page.screenshot({ animations: "disabled", caret: "hide" });
  await ctx.close();
  return { html, png };
}

// Différences entre deux images. Le navigateur a un léger bruit de rendu : une même version comparée
// à elle-même varie jusqu'à 15 pixels, de 10 niveaux de couleur sur 255. On tolère à peine plus.
async function compare(browser, a, b) {
  const page = await browser.newPage();
  const d = await page.evaluate(async imgs => {
    const px = async s => { const i = new Image(); i.src = "data:image/png;base64," + s; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext("2d"); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data; };
    const [x, y] = [await px(imgs[0]), await px(imgs[1])]; if (x.length !== y.length) return { max: 255, pixels: x.length };
    let max = 0, pixels = 0;
    for (let k = 0; k < x.length; k += 4) { const d = Math.max(Math.abs(x[k] - y[k]), Math.abs(x[k + 1] - y[k + 1]), Math.abs(x[k + 2] - y[k + 2])); if (d) { pixels++; max = Math.max(max, d); } }
    return { max, pixels };
  }, [a.toString("base64"), b.toString("base64")]);
  await page.close(); return d;
}

for (const [name, size] of Object.entries(SIZES)) for (const mode of ["light", "dark"]) for (const view of VIEWS)
  test.skip(`${name} ${mode} ${view}`, async ({ browser }, info) => {
    const { OLD, NEW } = info.project.metadata;
    const a = await shot(browser, OLD, size, mode, view), b = await shot(browser, NEW, size, mode, view);
    expect(b.html).toBe(a.html);
    const diff = a.png.equals(b.png) ? { max: 0, pixels: 0 } : await compare(browser, a.png, b.png);
    const ok = diff.max <= 16 && diff.pixels <= 40;
    if (!ok) { await info.attach("origine", { body: a.png, contentType: "image/png" }); await info.attach("nouvelle", { body: b.png, contentType: "image/png" }); }
    expect(ok, "images identiques, écart : " + JSON.stringify(diff)).toBe(true);
  });
