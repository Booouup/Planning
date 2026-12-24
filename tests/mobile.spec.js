/* Téléphone : les ajouts passent par le bouton flottant, sans doublon en haut des écrans. */
import { openForm, test, expect, prepare, DATA, stored, save } from "./helpers.js";

test.use({ viewport: { width: 390, height: 844 } });
// L'onglet Thèmes ouvre d'abord la liste des thèmes
const go = async (page, v) => { if (v === "themes") { await page.locator("#tabbar button", { hasText: "Thèmes" }).click(); if (await page.locator(".menu").count()) await page.locator(".menu [data-v=themes]").click(); } else if (v === "today") await page.evaluate(() => { const e = document.createElement("button"); e.dataset.act = "nav"; e.dataset.v = "today"; document.body.appendChild(e); e.click(); e.remove(); }); else await page.locator(`#tabbar [data-v="${v}"]`).click(); };

test("pas de bouton « Nouvelle… » en haut, sauf dans un thème", async ({ page }) => {
  await prepare(page); await page.goto("/");
  for (const v of ["today", "tasks", "prio", "cats", "themes", "habits"]) { await go(page, v); await expect(page.locator("#view .h1")).toBeVisible(); await expect(page.locator("#view .head .btn:visible:not([data-act=tDayToday]):not([data-act=newTheme])")).toHaveCount(0); await expect(page.locator(".fab")).toBeVisible(); }
  await go(page, "themes"); await page.locator("#view .tc[data-id=th1] .tchd > b").click();
  await expect(page.locator("#view .head [data-act=newTask]")).toBeVisible(); await expect(page.locator("#view .head [data-act=newTheme]")).toBeVisible();
});

test("thème ouvert : pas de bloc de progression, échéance au-dessus du titre", async ({ page }) => {
  const themes = DATA.themes.map(t => (t.id === "th1" ? { ...t, due: "2026-06-30" } : t));
  await prepare(page, { ...DATA, themes }); await page.goto("/"); await go(page, "themes"); await page.locator("#view .tc[data-id=th1] .tchd > b").click();
  await expect(page.locator("#view .prog")).toHaveCount(0); await expect(page.locator("#view .head .eyebrow")).toContainText("30 juin");
});

test("cartes de thèmes : contenu visible, ouvrable et à cocher", async ({ page }) => {
  const extra = Array.from({ length: 6 }, (_, i) => ({ ...DATA.tasks[3], id: "x" + i, title: "Plus " + i, theme: "th2" }));
  const events = DATA.events.map(e => ({ ...e, theme: "th1" }));
  await prepare(page, { ...DATA, events, tasks: DATA.tasks.map(t => (t.id === "t6" ? { ...t, theme: "th1" } : t.id === "t7" ? { ...t, theme: "th1" } : t.id === "t5" ? { ...t, theme: "th2" } : t)).concat(extra) });
  await page.goto("/"); await go(page, "themes");
  const c1 = page.locator("#view .tc[data-id=th1]"), c2 = page.locator("#view .tc[data-id=th2]");
  for (const x of ["Choisir le carrelage", "Appeler le plombier", "Réunion école", "Code du portail"]) await expect(c1.locator(".row.it", { hasText: x })).toBeVisible();
  await expect(c1.locator(".tcs .tcsh")).toHaveText(DATA.themes.find(t => t.id === "th3").name); await expect(c1.locator(".tcs .row.it")).toHaveCount(1);
  await expect(c2.locator(".row.it")).toHaveCount(6); await expect(c2.locator(".tcr2")).toHaveText("+ 1 autre");
  await openForm(c1.locator(".row.it", { hasText: "Réunion école" })); await expect(page.locator("#f-title")).toHaveValue("Réunion école"); await page.keyboard.press("Escape");
  await openForm(c1.locator(".row.it", { hasText: "plombier" })); await expect(page.locator("#f-title")).toHaveValue("Appeler le plombier"); await page.keyboard.press("Escape");
  await c1.locator("[data-act=toggleTask][data-id=t1]").click(); await expect(c1.locator(".row.it.done")).toHaveCount(1);
  expect((await stored(page, "tasks")).find(t => t.id === "t1").done).toBe(true);
  await c1.locator(".tchd > b").click(); await page.locator("#view .tc[data-id=th3]").waitFor(); await expect(page.locator("#view .tc[data-id=th3] .row.it")).toContainText(/Choisir le carrelage/);
  await go(page, "themes"); await page.locator("#view .tc[data-id=th1] .tcs .tcgo").click(); await expect(page.locator("#view .h1")).toHaveText(DATA.themes.find(t => t.id === "th3").name);
});

test("cartes de thèmes : le bouton + ajoute dans le bon thème", async ({ page }) => {
  await prepare(page); await page.goto("/"); await go(page, "themes");
  for (const [sel, theme] of [[".tcw > .tcadd[data-theme=th1]", "th1"], [".tcs .tcadd[data-theme=th3]", "th3"]]) {
    await page.locator("#view " + sel).click(); await page.locator(".menu [data-act=newTask]").click(); await page.locator("#f-title").fill("Ajout " + theme); await save(page);
    await expect(page.locator("#view .tc[data-id=th1]")).toContainText("Ajout " + theme);
    expect((await stored(page, "tasks")).find(t => t.title === "Ajout " + theme).theme).toBe(theme);
  }
  await expect(page.locator("#view .tcs .row.it", { hasText: "Ajout th3" })).toBeVisible();
  await page.locator("#view .tcw > .tcadd[data-theme=th1]").scrollIntoViewIfNeeded(); await page.waitForTimeout(600); /* l'écran finit de défiler avant d'ouvrir le menu */ await page.locator("#view .tcw > .tcadd[data-theme=th1]").click(); await page.waitForTimeout(300); await page.locator("#view .tcw > .tcadd[data-theme=th1]").click(); await expect(page.locator(".menu")).toHaveCount(0);
  await page.locator("#view .tcs .tcadd[data-theme=th3]").click(); const m = await page.locator(".menu").boundingBox(); expect(m.x >= 0 && m.x + m.width <= 390 && m.y >= 0 && m.y + m.height <= 844).toBe(true);
  await expect(page.locator(".menu button")).toHaveText(["Sous-thème", "Élément"]); await page.locator(".menu [data-act=newTheme]").click(); await page.locator("#f-title").fill("Plans"); await save(page);
  expect((await stored(page, "themes")).find(t => t.name === "Plans").parent).toBe("th3"); await expect(page.locator("#view .tcsh", { hasText: "Plans" })).toBeVisible();
});

test("la couleur choisie reste visible", async ({ page }) => {
  await prepare(page); await page.goto("/"); await go(page, "themes");
  await page.locator("#view .head [data-act=newTheme]").click();
  for (const b of await page.locator("#layer .sw").all()) {
    await b.click(); await expect(b).toHaveAttribute("aria-pressed", "true");
    const [fond, voulu] = await b.evaluate(e => { const t = document.createElement("i"); t.style.color = e.dataset.v; document.body.append(t); const c = getComputedStyle(t).color; t.remove(); return [getComputedStyle(e).backgroundColor, c]; });
    expect(fond).toBe(voulu);
  }
});

test("priorités : une case par niveau de priorité", async ({ page }) => {
  await prepare(page); await page.goto("/"); await go(page, "prio");
  await expect(page.locator("#view .q header b")).toHaveText(["Urgent et important", "Urgent mais pas important", "Important mais pas urgent", "Ni urgent ni important"]);
  await expect(page.locator("#view .q header small")).toHaveText(["À faire en premier", "À faire vite, ou à confier", "À planifier", "Quand il y a du temps"]);
});

test("téléphone : ajout d'une tâche (bouton flottant), d'une habitude et d'un thème", async ({ page }) => {
  await prepare(page); await page.goto("/");
  for (const [act, col, key] of [["newTask", "tasks", "title"], ["newHabit", "habits", "name"], ["newTheme", "themes", "name"]]) {
    if (act === "newTask") { await page.locator(".fab").click(); await expect(page.locator("#layer .pgrid [data-act=newTask]")).toHaveCount(6); await page.locator("#layer .pgrid [data-act=newTask]").first().click(); }
    else { await go(page, act === "newHabit" ? "habits" : "themes"); await page.locator(`#view [data-act=${act}]:visible`).first().click(); }
    await page.locator("#f-title").fill("Essai " + act); await save(page);
    await expect.poll(async () => (await stored(page, col)).concat(await stored(page, "p:" + col)).some(x => x[key] === "Essai " + act)).toBe(true);
  }
});

test("priorités : tout élément sans priorité est dans « Ni urgent ni important »", async ({ page }) => {
  await prepare(page); await page.goto("/"); await go(page, "prio");
  const q = page.locator('[data-q="4"]');
  // tâche, note et rendez-vous sans priorité
  for (const title of ["Repeindre le volet", "Code du portail", "Réunion école"]) await expect(q).toContainText(title);
  await q.locator("header [data-act=newTask]").click();
  await expect(page.locator('#layer [data-g=prio][aria-pressed="true"]')).toHaveText("Ni urgent ni important");
  await expect(page.locator("#layer [data-g=prio]")).toHaveText(["Urgent et important", "Urgent mais pas important", "Important mais pas urgent", "Ni urgent ni important"]);
});

test("bulles : repère de priorité selon le niveau", async ({ page }) => {
  await prepare(page); await page.goto("/"); await go(page, "prio");
  await expect(page.locator('#view .row[data-id="t1"] .pmk')).toHaveClass("pmk p3");
  await expect(page.locator('#view .row[data-id="t2"] .pmk')).toHaveAttribute("aria-label", "Urgent mais pas important");
  await expect(page.locator('#view .row[data-id="t4"] .pmk')).toHaveCount(0);
});

// Le « + » doit toucher les bords et la barre d'onglets, quelle que soit la taille du texte
for (const size of ["s", "", "l"]) test("bouton + glissé jusqu'aux bords, taille « " + (size || "normale") + " »", async ({ page }) => {
  await prepare(page); await page.goto("/"); await expect(page.locator(".fab")).toBeVisible();
  await page.evaluate(s => { document.documentElement.dataset.size = s; }, size);
  const box = () => page.evaluate(() => { const r = document.querySelector(".fab").getBoundingClientRect(), t = document.getElementById("tabbar").getBoundingClientRect(); return { left: r.left, right: innerWidth - r.right, bottom: t.top - r.bottom }; });
  const drag = async (x, y) => {
    const r = await page.locator(".fab").boundingBox();
    await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await page.mouse.down(); await page.waitForTimeout(500);
    await page.mouse.move(x, y, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(700);
  };
  await drag(389, 843); let b = await box(); expect(Math.abs(b.right)).toBeLessThan(2); expect(Math.abs(b.bottom)).toBeLessThan(2);
  await drag(1, 843); b = await box(); expect(Math.abs(b.left)).toBeLessThan(2); expect(Math.abs(b.bottom)).toBeLessThan(2);
});

test("liste à cocher : terminée par erreur puis rouverte, tous les éléments sont décochés", async ({ page }) => {
  await prepare(page); await page.goto("/"); await go(page, "tasks");
  const btn = page.locator("#view [data-act=toggleTask][data-id=t5]").first();
  await btn.click(); await expect.poll(async () => (await stored(page, "tasks")).find(t => t.id === "t5").items.map(i => i.d)).toEqual([1, 1]);
  await page.locator("#view [data-act=toggleTask][data-id=t5]").first().click();
  await expect.poll(async () => { const t = (await stored(page, "tasks")).find(x => x.id === "t5"); return [t.done, ...t.items.map(i => i.d)]; }).toEqual([false, 0, 0]);
});

test("fiche d'un élément : « Retour » ferme sans rien valider ; les tâches ont aussi « Terminer »", async ({ page }) => {
  await prepare(page); await page.goto("/"); await go(page, "tasks");
  const acts = page.locator("#layer .fbar .fb"), done = () => stored(page, "tasks").then(a => a.find(t => t.id === "t1").done);
  await page.locator("#view .row.it[data-id=t1]").first().click();
  await expect(page.locator("#layer .vw")).toBeVisible(); await expect(page.locator("#layer [data-act=viewDone][aria-label=Terminer]")).toHaveCount(1);
  await page.locator("#layer [data-act=closeModal]").click(); await expect(page.locator("#layer .vw")).toHaveCount(0); expect(await done()).toBe(false);
  await page.locator("#view .row.it[data-id=t1]").first().click(); await page.locator("#layer [data-act=viewDone][aria-label=Terminer]").click();
  await expect(page.locator("#layer .vw")).toHaveCount(0); expect(await done()).toBe(true);
  await page.locator("#view .row.it[data-id=t1]").first().click(); await expect(page.locator("#layer [data-act=viewDone][aria-label=Rouvrir]")).toHaveCount(1); await page.locator("#layer [data-act=closeModal]").click();
  const ev = DATA.events[0].id; await page.locator("#view .row.it[data-id=\"" + ev + "\"]").first().click();
  await expect(page.locator("#layer [data-act=viewDone]")).toHaveCount(0); await expect(acts).toHaveCount(4); await page.locator("#layer [data-act=closeModal]").click(); await expect(page.locator("#layer .vw")).toHaveCount(0);
});

test("réglage « Titres longs » : raccourci avec … le titre reste sur une ligne, avec les icônes de droite", async ({ page }) => {
  const long = { ...DATA.tasks[0], id: "tl", title: "Un titre vraiment très long qui ne tient pas sur une seule ligne dans une bulle de téléphone", who: "u2", prio: 3, at: 1781000000050 };
  await prepare(page, { ...DATA, tasks: DATA.tasks.concat([long]), "p:prefs": [{ id: "main", longTitles: "cut" }] }); await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-lt", "cut");
  const r = await page.evaluate(() => { const row = document.querySelector("#view .row.it[data-id=tl]"), b = row.querySelector(".t b"), s = row.querySelector(".bside"); const rb = b.getBoundingClientRect(), rs = s.getBoundingClientRect(); return { ell: getComputedStyle(b).textOverflow, cut: b.scrollWidth > b.clientWidth, sameLine: rs.top < rb.bottom && rs.bottom > rb.top, h: rb.height }; });
  expect(r.ell).toBe("ellipsis"); expect(r.cut).toBe(true); expect(r.sameLine).toBe(true); expect(r.h).toBeLessThan(30);
});

test("liste à cocher : commentaire sur une case, conservé quand on coche, termine/rouvre ou modifie", async ({ page }) => {
  await prepare(page); await page.goto("/"); await go(page, "tasks");
  const items = () => stored(page, "tasks").then(a => a.find(t => t.id === "t5").items);
  await page.locator("#view .row.it[data-id=t5]").first().click();
  await page.locator("#layer .vitw").nth(1).locator(".vcb[data-act=itemCmt]").click();
  await page.locator("#layer .vicin").fill("Plutôt du pain complet"); await page.keyboard.press("Enter");
  await expect(page.locator("#layer .vicm .cmt")).toHaveCount(1); await expect(page.locator("#layer .vitw").nth(1).locator(".vcb b")).toHaveText("1");
  await expect.poll(async () => (await items())[1].c?.[0].t).toBe("Plutôt du pain complet");
  expect((await items())[0].c).toBeUndefined();
  await page.locator("#layer .vitw").nth(1).locator(".vit").click(); await expect.poll(async () => (await items())[1].d).toBe(1);
  expect((await items())[1].c).toHaveLength(1);
  await page.locator("#layer [data-act=viewDone]").click();
  await page.locator("#view .row.it[data-id=t5]").first().click(); await page.locator("#layer [data-act=editItem]").click();
  await page.locator("#layer [data-act=save], #layer .acts .btn.primary").last().click();
  await expect.poll(async () => (await items())[1].c?.[0].t).toBe("Plutôt du pain complet");
  await page.locator("#view .row.it[data-id=t5]").first().click();
  await page.locator("#layer .vitw").nth(1).locator(".vcb[data-act=itemCmt]").click(); await page.locator("#layer .vicm [data-act=itemCmtDel]").click();
  await expect.poll(async () => (await items())[1].c?.length).toBe(0);
});
