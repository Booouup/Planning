import fs from "node:fs";
import { test as base, expect } from "@playwright/test";
export { expect };

// Mercredi 17 juin 2026, 10 h : toutes les dates des tests sont calées dessus.
export const NOW = new Date("2026-06-17T10:00:00+02:00");
const at = NOW.getTime() - 5 * 864e5;

export const DATA = {
  members: [{ id: "local", name: "Alice", color: "#0C8F74", at }, { id: "u2", name: "Bruno", color: "#5B6CE0", at }],
  lists: [{ id: "l1", name: "Courses", at }, { id: "l2", name: "Maison", at }],
  themes: [
    { id: "th1", name: "Travaux", color: "#D99A2B", parent: "", at: at + 1 },
    { id: "th2", name: "Pharmacie", color: "#2E9BD6", parent: "", at: at + 2 },
    { id: "th3", name: "Cuisine", color: "#D99A2B", parent: "th1", at: at + 3 },
  ],
  tasks: [
    { id: "t1", title: "Appeler le plombier", kind: "task", items: [], notes: "", due: "2026-06-17", time: "14:00", list: "l2", theme: "th1", who: "local", prio: 3, repeat: "", done: false, doneAt: 0, by: "local", at: at + 1 },
    { id: "t2", title: "Payer la cantine", kind: "task", items: [], notes: "", due: "2026-06-15", time: "", list: "", theme: "", who: "u2", prio: 2, repeat: "", done: false, doneAt: 0, by: "u2", at: at + 2, comments: [{ by: "u2", t: "Avant vendredi", at }] },
    { id: "t3", title: "Choisir le carrelage", kind: "task", items: [], notes: "", due: "", time: "", list: "", theme: "th3", who: "", prio: 0, repeat: "", done: false, doneAt: 0, by: "local", at: at + 3 },
    { id: "t4", title: "Repeindre le volet", kind: "task", items: [], notes: "", due: "", time: "", list: "", theme: "", who: "", prio: 0, repeat: "", done: false, doneAt: 0, by: "local", at: at + 4 },
    { id: "t5", title: "Marché", kind: "list", items: [{ t: "Pommes", d: 1 }, { t: "Pain", d: 0 }], notes: "", due: "2026-06-17", time: "", list: "l1", theme: "", who: "", prio: 0, repeat: "", done: false, doneAt: 0, by: "local", at: at + 5 },
    { id: "t6", title: "Code du portail", kind: "note", items: [], notes: "Demander à la voisine", due: "", time: "", list: "", theme: "", who: "", prio: 0, repeat: "", done: false, doneAt: 0, by: "local", at: at + 6 },
    { id: "t7", title: "Ranger le garage", kind: "task", items: [], notes: "", due: "2026-06-16", time: "", list: "", theme: "", who: "local", prio: 1, repeat: "", done: true, doneAt: at + 4 * 864e5, doneBy: "local", by: "local", at: at + 7 },
  ],
  events: [{ id: "e1", title: "Réunion école", date: "2026-06-19", time: "18:00", end: "19:00", place: "École", notes: "", theme: "", remind: "", who: [], by: "local", at }],
  habits: [{ id: "h1", name: "Lire 15 minutes", days: [1, 2, 3, 4, 5, 6, 0], who: [], by: "local", at }],
  checks: [{ id: "h1_2026-06-16_local", habit: "h1", date: "2026-06-16", uid: "local" }, { id: "h1_2026-06-15_local", habit: "h1", date: "2026-06-15", uid: "local" }],
  "p:tasks": [{ id: "p1", title: "Cadeau surprise", kind: "task", items: [], notes: "", due: "2026-06-18", time: "", list: "", theme: "", who: "", prio: 0, repeat: "", done: false, doneAt: 0, by: "local", at: at + 8 }],
};

// La version d'origine demande ses polices à Google : on lui donne les mêmes fichiers que ceux inclus dans la nouvelle.
const fonts = new URL("../src/fonts/", import.meta.url), CORS = { "Access-Control-Allow-Origin": "*" };
const fontCss = fs.readFileSync(new URL("../src/styles/fonts.css", import.meta.url), "utf8").replaceAll("../fonts/", "https://fonts.gstatic.com/");

export async function prepare(page, data = DATA, extra = {}) {
  await page.clock.install({ time: NOW });
  await page.route(/fonts\.googleapis\.com/, r => r.fulfill({ contentType: "text/css", headers: CORS, body: fontCss }));
  await page.route(/fonts\.gstatic\.com/, r => r.fulfill({ contentType: "font/woff2", headers: CORS, body: fs.readFileSync(new URL(r.request().url().split("/").pop(), fonts)) }));
  await page.addInitScript(([d, x]) => {
    if (sessionStorage.getItem("seeded")) return;
    sessionStorage.setItem("seeded", "1");
    for (const k in d) localStorage.setItem("foyer:" + k, JSON.stringify(d[k]));
    // Nouveautés déjà vues : la fenêtre ne gêne pas les autres tests (nouveautes.spec.js la teste).
    localStorage.setItem("planning:news", "999");
    for (const k in x) localStorage.setItem(k, x[k]);
  }, [data, extra]);
}

export const stored = (page, col) => page.evaluate(c => JSON.parse(localStorage.getItem("foyer:" + c) || "[]"), col);
export const one = async (page, col, id) => (await stored(page, col)).find(x => x.id === id);
// Aujourd'hui et Calendrier ne sont plus des onglets du menu : on y accède comme le fait le sélecteur de la page Tâches.
export const go = async (page, v) => {
  const b = page.locator(`#nav [data-act="nav"][data-v="${v}"]`);
  if (await b.count()) await b.click();
  else await page.evaluate(v => { const e = document.createElement("button"); e.dataset.act = "nav"; e.dataset.v = v; document.body.appendChild(e); e.click(); e.remove(); }, v);
};
// Un clic ouvre une fiche en lecture seule (nouvelle version) ou directement le formulaire (version d'origine).
export const openForm = async loc => {
  await loc.click(); const page = loc.page();
  await page.locator("#layer .modal").waitFor();
  const m = page.locator("#layer [data-act=editItem]"); if (await m.count()) await m.click();
};
/* Réglages : ouvre une rubrique (liste de gauche sur ordinateur, bloc replié sur téléphone) */
export const rub = async (page, id) => { const b = page.locator(`[data-act=setR][data-id=${id}]:visible`).first(); if (!(await b.count())) return; if ((await b.getAttribute("aria-current")) !== "true" && (await b.getAttribute("aria-expanded")) !== "true") await b.click(); };
export const row = (page, id) => page.locator(`#view .row[data-id="${id}"]`);
export const save = page => page.locator("#layer .btn.primary").last().click();

export async function drag(page, from, to, fx = 0.5, fy = 0.5) {
  for (let i = 0; i < 5; i++) { try { await from.scrollIntoViewIfNeeded(); break } catch (e) { if (i === 4) throw e; await page.waitForTimeout(150) } }
  const a = await from.boundingBox(), b = await to.boundingBox();
  await page.mouse.move(a.x + Math.min(a.width / 4, 100), a.y + Math.min(a.height / 2, 14)); // départ à gauche : le bouton « Ajouter à ce thème » occupe le haut à droite des cartes
  await page.mouse.down();
  await page.mouse.move(a.x + 60, a.y + 30, { steps: 4 });
  await page.mouse.move(b.x + b.width * fx, b.y + b.height * fy, { steps: 8 });
  await page.mouse.up();
  await page.clock.runFor(500); // un clic juste après un glisser est volontairement ignoré
}

// Toute erreur JavaScript fait échouer le test.
export const test = base.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on("pageerror", e => errors.push(String(e)));
    await use(page);
    expect(errors).toEqual([]);
  },
});

// Le champ de saisie rapide est replié derrière une icône dans la nouvelle version ; la version d'origine l'affiche déjà.
export const qopen = async p => { if (await p.locator("#qwrite").count()) await p.locator("#qwrite").click(); };
// Supprimer une ligne : corbeille de la bulle dans la version d'origine, bouton « Supprimer » de la fiche dans la nouvelle.
export const delRow = async (p, r) => {
  if (await r.locator(".rdel").count()) { await r.hover(); const b = r.locator(".rdel"); await b.click(); await b.click(); }
  else { await r.click(); const b = p.locator("#layer [data-act=del]"); await b.click(); await b.click(); }
};
