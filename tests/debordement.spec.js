/* Contrôle : aucune lettre ne sort de son cadre (bulle, carte, bouton, champ, pastille...), sur plusieurs largeurs et tailles de texte. */
import { test, expect, prepare, DATA } from "./helpers.js";

const LONG = "Anticonstitutionnellement-et-très-longuement";
const at = 1781000000000;
const STRESS = (() => {
  const t = DATA.tasks, tk = (id, o) => ({ ...t[0], id, at: at + 50, ...o });
  return {
    ...DATA,
    themes: DATA.themes.concat([{ id: "th9", name: "Rénovation de la salle de bain et de la cuisine", color: "#7A5CE0", parent: "th1", at: at + 9 }]),
    lists: DATA.lists.concat([{ id: "l9", name: "Liste de courses du week-end très longue", at: at + 9 }]),
    tasks: t.concat([
      tk("x1", { title: LONG + " " + LONG, theme: "th9", list: "l9", who: "u2", prio: 3, due: "2026-06-17", time: "14:00" }),
      tk("x2", { title: "Acheter des pommes, du pain, du lait, des œufs et des tomates pour la semaine prochaine", kind: "list", items: [{ t: LONG, d: 0 }, { t: "Un élément avec un texte assez long pour passer sur plusieurs lignes", d: 1 }], due: "2026-06-18", prio: 2, theme: "th9" }),
      tk("x3", { title: "Note longue", kind: "note", notes: LONG + " " + LONG + " et un texte " + "très ".repeat(40), prio: 1 }),
      tk("x4", { title: "Tâche avec commentaire", comments: [{ by: "u2", t: LONG + " " + LONG, at }, { by: "local", t: "Un commentaire normal mais assez long pour revenir à la ligne plusieurs fois dans la bulle", at }] }),
    ]),
    events: DATA.events.concat([{ ...DATA.events[0], id: "ex", title: "Rendez-vous " + LONG, place: "Lieu " + LONG, date: "2026-06-17", who: ["local", "u2"], theme: "th9" }]),
  };
})();

// Dans la page : liste les textes qui sortent de leur cadre ou qui sont coupés.
function scan() {
  const out = [], tol = 1.5, name = e => e.tagName.toLowerCase() + (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 3).join(".") : "") + (e.id ? "#" + e.id : "");
  const shown = e => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === "none" || c.visibility === "hidden" || +c.opacity === 0) return false; } const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const framed = e => { const c = getComputedStyle(e); const b = c.borderStyle !== "none" && (parseFloat(c.borderTopWidth) + parseFloat(c.borderLeftWidth)) > 0; const bg = c.backgroundColor !== "rgba(0, 0, 0, 0)" && c.backgroundColor !== "transparent"; return e === document.body || b || bg || c.overflowX === "hidden" || c.overflowX === "clip"; };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const seen = new Set();
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const txt = n.nodeValue.trim(); if (!txt) continue; const p = n.parentElement; if (!p || /^(SCRIPT|STYLE|OPTION|TITLE|NOSCRIPT|TEXTAREA)$/.test(p.tagName) || p.closest("svg,select,[hidden]") || !shown(p)) continue;
    const rg = document.createRange(); rg.selectNodeContents(n); const rs = [...rg.getClientRects()].filter(r => r.width > 0.5 && r.height > 0.5); if (!rs.length) continue;
    const L = Math.min(...rs.map(r => r.left)), R = Math.max(...rs.map(r => r.right)), T = Math.min(...rs.map(r => r.top)), B = Math.max(...rs.map(r => r.bottom));
    /* texte dans une zone qui défile (onglets, colonnes) ou hors écran : voulu */
    let scrolled = R < 0 || L > innerWidth; for (let a = p; a && a !== document.body; a = a.parentElement) { const c = getComputedStyle(a); if (c.overflowX === "auto" || c.overflowX === "scroll") { const fr = a.getBoundingClientRect(); if (L < fr.left - tol || R > fr.right + tol) scrolled = true; } }
    if (scrolled) continue;
    let f = p; while (f && !framed(f)) f = f.parentElement; if (!f) continue;
    const check = (box, kind) => { const fr = box.getBoundingClientRect(); const dl = fr.left - L, dr = R - fr.right, dt = fr.top - T, db = B - fr.bottom; const cs = getComputedStyle(box), vert = kind === "frame" && cs.overflowY === "visible"; const m = Math.max(dl, dr, vert ? dt : -9, vert ? db : -9); if (m > tol) { const k = name(p) + "|" + name(box); if (!seen.has(k)) { seen.add(k); out.push(kind + " « " + txt.slice(0, 40) + " » dans " + name(p) + " ; cadre " + name(box) + " ; dépasse de " + Math.round(m) + "px [texte " + Math.round(L) + "→" + Math.round(R) + ", cadre " + Math.round(fr.left) + "→" + Math.round(fr.right) + ", bulle « " + ((box.closest(".row,.e,.tci,.tc") || {}).textContent || "").slice(0, 28) + " » " + Math.round(((box.closest(".row,.e,.tci,.tc") || box).getBoundingClientRect()).width) + "px, dans " + (box.parentElement ? name(box.parentElement) : "") + " > " + (box.parentElement && box.parentElement.parentElement ? name(box.parentElement.parentElement) : "") + "]"); } } };
    { const cs = getComputedStyle(f); const ell = cs.textOverflow === "ellipsis" || cs.webkitLineClamp !== "none"; if (!ell) check(f, "frame"); }
    for (let a = p; a && a !== document.documentElement; a = a.parentElement) { const c = getComputedStyle(a); if ((c.overflowX === "hidden" || c.overflowX === "clip") && a !== document.body) { let ell = false; for (let q = p; q; q = q.parentElement) { const d = getComputedStyle(q); if (d.textOverflow === "ellipsis" || d.webkitLineClamp !== "none") ell = true; if (q === a) break; } if (ell) continue; const fr = a.getBoundingClientRect(); if (L < fr.left - tol || R > fr.right + tol) { const k = "clip" + name(p) + name(a); if (!seen.has(k)) { seen.add(k); out.push("coupé « " + txt.slice(0, 40) + " » dans " + name(p) + " ; cadre qui coupe " + name(a)); } } } }
  }
  if (document.documentElement.scrollWidth > innerWidth + 1) out.push("la page déborde en largeur : " + document.documentElement.scrollWidth + " > " + innerWidth);
  return out;
}

const SIZES = [["s", "petit"], ["", "normal"], ["l", "grand"]];
const SCREENS = [[320, 640], [390, 844], [768, 1024], [1280, 900]];
const VIEWS = ["today", "tasks", "cal", "prio", "themes", "cats", "habits", "annivs", "fam", "settings"];

for (const [W, H] of SCREENS) for (const [size, label] of SIZES) test(`aucun texte ne déborde : ${W}×${H}, texte ${label}`, async ({ page }) => {
  await page.setViewportSize({ width: W, height: H });
  await prepare(page, STRESS); await page.goto("/"); await expect(page.locator("#view")).toContainText("Bonjour");
  await page.evaluate(s => { document.documentElement.dataset.size = s; }, size);
  const bad = [];
  const nav = v => page.evaluate(v => { const e = document.createElement("button"); e.dataset.act = "nav"; e.dataset.v = v; document.body.appendChild(e); e.click(); e.remove(); }, v);
  const run = async where => { await page.waitForTimeout(150); for (const m of await page.evaluate(scan)) bad.push(where + " → " + m); };
  for (const v of VIEWS) { await nav(v); await run("écran " + v); }
  await nav("tasks");
  for (const b of ["Semaine", "Mois"]) { const s = page.locator("#view .seg button", { hasText: b }).first(); if (await s.count()) { await s.click(); await run("tâches, " + b); } }
  await nav("today");
  for (const id of ["x1", "x2", "x3", "x4", "ex", "t1"]) {
    const r = page.locator(`#view .row.it[data-id="${id}"]`).first(); if (!(await r.count())) continue;
    await r.click(); if (await page.locator("#layer .modal").count()) { await run("fiche " + id); const e = page.locator("#layer [data-act=editItem]"); if (await e.count()) { await e.click(); await run("formulaire " + id); } await page.keyboard.press("Escape"); await page.locator("#layer .modal").waitFor({ state: "detached" }).catch(() => {}); }
  }
  const c = page.locator("#view [data-act=cmtOpen][data-id=x4]").first(); if (await c.count()) { await c.click(); await run("commentaires"); await page.keyboard.press("Escape"); }
  expect(bad, bad.join("\n")).toEqual([]);
});
