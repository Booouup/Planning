import fs from "node:fs";
import { test, expect, prepare, DATA, stored, one, go, row, save, drag, openForm, rub, qopen, delRow } from "./helpers.js";

test.describe("avec des données", () => {
  test.beforeEach(async ({ page }) => { await prepare(page); await page.goto("/"); await expect(page.locator("#view .h1")).toBeVisible(); });

  test("saisie rapide en français", async ({ page }) => {
    await qopen(page); await page.locator("#qa").fill("Appeler l'école demain 9h !1 #courses @bruno");
    await expect(page.locator("#qprev .pill")).toHaveCount(5);
    await page.locator("#qa").press("Enter");
    const t = (await stored(page, "tasks")).at(-1);
    expect(t).toMatchObject({ title: "Appeler l'école", due: "2026-06-18", time: "09:00", prio: 3, list: "l1", who: "u2", kind: "task" });
    await qopen(page); await page.locator("#qa").fill("note : idées vacances"); await page.locator("#qa").press("Enter");
    expect((await stored(page, "tasks")).at(-1).kind).toBe("note");
    await qopen(page); await page.locator("#qa").fill("liste : valise"); await page.locator("#qa").press("Enter");
    expect((await stored(page, "tasks")).at(-1).kind).toBe("list");
  });

  test("créer, modifier, cocher, rouvrir une tâche", async ({ page }) => {
    await page.locator("#view [data-act=newTask]:visible").first().click();
    await page.locator("#f-title").fill("Tondre");
    await page.locator("#f-due").fill("2026-06-17"); await page.locator("#f-time").fill("16:30");
    await page.locator('#layer [data-g=prio][data-v="2"]').click();
    await page.locator("#f-rem").selectOption("30");
    await save(page);
    let t = (await stored(page, "tasks")).at(-1);
    expect(t).toMatchObject({ title: "Tondre", prio: 2, remind: "30", due: "2026-06-17" });
    await openForm(row(page, t.id)); await page.locator("#f-title").fill("Tondre la pelouse"); await save(page);
    await expect(row(page, t.id)).toContainText("Tondre la pelouse");
    await row(page, t.id).locator(".chk").click();
    expect(await one(page, "tasks", t.id)).toMatchObject({ done: true, doneBy: "local" });
    await go(page, "tasks"); { const fd = page.locator("[data-act=fDone]"); if ((await fd.getAttribute("aria-pressed")) !== "true") await fd.click(); }
    await row(page, t.id).locator(".chk").click();
    expect((await one(page, "tasks", t.id)).done).toBe(false);
  });

  test("notes, listes à cocher et ajout rapide d'éléments", async ({ page }) => {
    await go(page, "tasks");
    await expect(row(page, "t6")).toContainText("Demander à la voisine");
    if (await page.locator("[data-liadd=t5]").count()) { // version d'origine : éléments visibles dans la bulle
      await page.locator("[data-liadd=t5]").fill("Lait"); await page.locator("[data-liadd=t5]").press("Enter");
      expect((await one(page, "tasks", "t5")).items).toHaveLength(3);
      await expect(page.locator("[data-liadd=t5]")).toBeFocused();
      await row(page, "t5").locator(".its .chk").nth(1).click();
      await row(page, "t5").locator(".its .chk").nth(2).click();
    } else { // nouvelle version : les éléments n'apparaissent que dans la fiche, où on les coche
      await expect(row(page, "t5").locator(".its")).toHaveCount(0);
      await openForm(row(page, "t5")); await page.locator("#f-items .iin").last().press("Enter"); await page.locator("#f-items .iin").last().fill("Lait"); await save(page);
      expect((await one(page, "tasks", "t5")).items).toHaveLength(3);
      await row(page, "t5").click(); await page.locator('#layer [data-act=viewItemTog][data-i="1"]').click(); await page.locator('#layer [data-act=viewItemTog][data-i="2"]').click();
      await page.keyboard.press("Escape");
    }
    await page.locator("#view [data-act=newTask]:visible").first().click(); await page.locator("#layer [data-g=kind][data-v=list]").click(); await page.locator("#f-title").fill("Pique-nique");
    await page.locator("#f-items .iin").first().fill("Œufs"); await page.locator("#f-items .iin").first().press("Enter");
    await expect(page.locator("#f-items .iin")).toHaveCount(2);
    await save(page);
    expect((await stored(page, "tasks")).at(-1)).toMatchObject({ title: "Pique-nique", kind: "list", items: [{ t: "Œufs", d: 0 }] });
  });

  test("événement : créer, puis transformer en tâche", async ({ page }) => {
    await page.locator("#plusBtn").click(); await page.locator(".menu [data-act=newTask]").click();
    await page.locator("#layer [data-g=kind][data-v=event], #layer [data-g=kind][data-v=sortie]").first().click();
    await page.locator("#f-title").fill("Dentiste"); await page.locator("#f-due").fill("2026-06-17");
    await page.locator("#f-time").fill("11:00"); await page.locator("#f-end").fill("11:30"); await page.locator("#f-place").fill("Centre");
    await page.locator("#layer [data-g=who][data-v=u2]").click(); await save(page);
    const e = (await stored(page, "events")).at(-1);
    expect(e).toMatchObject({ title: "Dentiste", date: "2026-06-17", time: "11:00", end: "11:30", place: "Centre", who: ["u2"] });
    await openForm(row(page, e.id)); await page.locator("#layer [data-g=kind][data-v=task]").click(); await save(page);
    expect(await one(page, "events", e.id)).toBeUndefined();
    expect((await stored(page, "tasks")).at(-1)).toMatchObject({ title: "Dentiste", kind: "task", due: "2026-06-17" });
  });

  for (const [rep, due, next] of [["daily", "2026-06-17", "2026-06-18"], ["weekdays", "2026-06-19", "2026-06-22"], ["weekly", "2026-06-17", "2026-06-24"], ["biweekly", "2026-06-17", "2026-07-01"], ["monthly", "2026-06-17", "2026-07-17"], ["yearly", "2026-06-17", "2027-06-17"]])
    test("répétition " + rep, async ({ page }) => {
      await go(page, "tasks"); await openForm(row(page, "t4"));
      await page.locator("#f-due").fill(due); await page.locator("#f-rep").selectOption(rep); await save(page);
      await row(page, "t4").locator(".chk").click();
      expect(await one(page, "tasks", "t4")).toMatchObject({ due: next, done: false });
    });

  test("rappels : 10 minutes avant, à l'heure, aucun", async ({ page }) => {
    await openForm(row(page, "t1")); await page.locator("#f-time").fill("10:12"); await page.locator("#f-rem").selectOption("10"); await save(page);
    await openForm(row(page, "t5")); await page.locator("#f-time").fill("10:12"); await page.locator("#f-rem").selectOption("none"); await save(page);
    await page.evaluate(() => { window.msgs = []; new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(n => n.className === "toast" && window.msgs.push(n.textContent)))).observe(document.body, { childList: true }); });
    await page.clock.runFor(4 * 60000);
    const m = await page.evaluate(() => window.msgs.filter(x => x.startsWith("🔔")));
    expect(m).toHaveLength(1); expect(m[0]).toContain("À faire : Appeler le plombier dans");
  });

  test("priorités : glisser d'une case à l'autre change la priorité", async ({ page }) => {
    test.skip(test.info().project.name === "origine", "La version d'origine garde la matrice d'Eisenhower");
    await go(page, "prio");
    await expect(page.locator('[data-q="1"]')).toContainText("Appeler le plombier");
    await drag(page, row(page, "t4"), page.locator('[data-q="4"] header'));
    expect(await one(page, "tasks", "t4")).toMatchObject({ prio: 0 });
    await drag(page, row(page, "t1"), page.locator('[data-q="2"] header'));
    expect(await one(page, "tasks", "t1")).toMatchObject({ prio: 2 });
  });

  test("réordonner les tâches", async ({ page }) => {
    await go(page, "tasks");
    await drag(page, row(page, "t4"), row(page, "t3"), 0.5, 0.2);
    const a = await one(page, "tasks", "t4"), b = await one(page, "tasks", "t3");
    expect(a.ord).toBeLessThan(b.ord);
  });

  test("calendrier mois et semaine : glisser un élément", async ({ page }) => {
    await go(page, "cal");
    await drag(page, page.locator('.cell .e[data-id="e1"]'), page.locator('.cell[data-d="2026-06-24"]'));
    expect((await one(page, "events", "e1")).date).toBe("2026-06-24");
    await page.locator('[data-act=tMode][data-v=week], [data-act=calMode][data-v=week]').first().click();
    await drag(page, page.locator('.wkd .e[data-id="p1"]'), page.locator('.wkd[data-d="2026-06-20"]'));
    expect((await one(page, "p:tasks", "p1")).due).toBe("2026-06-20");
    await page.locator('[data-act=calMove][data-v="1"]').click();
    await expect(page.locator('.wkd[data-d="2026-06-24"]')).toContainText("Réunion école");
    await page.locator('[data-act=calToday]').click();
    await expect(page.locator(".wkd.today")).toHaveCount(1);
  });

  test("thèmes : sous-thèmes, ordre, déplacement, duplication, suppression annulée", async ({ page }) => {
    await go(page, "themes");
    await page.locator('#view .tc[data-id="th3"]').waitFor({ state: "detached" });
    await drag(page, page.locator('#view .tc[data-id="th2"]'), page.locator('#view .tc[data-id="th1"]'), 0.1, 0.5);
    expect((await one(page, "themes", "th2")).ord).toBeLessThan((await one(page, "themes", "th1")).ord);
    await drag(page, page.locator('#view .tc[data-id="th2"]'), page.locator('#view .tc[data-id="th1"]'));
    expect((await one(page, "themes", "th2")).parent).toBe("th1");
    await page.locator('#view .tc[data-id="th1"] > b, #view .tc[data-id="th1"] .tchd > b').click({ position: { x: 20, y: 8 } });
    await page.locator("#view [data-act=newTheme]").click(); await page.locator("#f-title").fill("Salle de bain");
    await page.locator('#layer [data-g=vis][data-v=shared]').click(); await save(page);
    const sb = (await stored(page, "themes")).at(-1); expect(sb).toMatchObject({ name: "Salle de bain", parent: "th1" });
    await drag(page, row(page, "t3"), page.locator(`#nav [data-id="${sb.id}"]`));
    expect((await one(page, "tasks", "t3")).theme).toBe(sb.id);
    await page.locator("[data-act=themeDup]").click();
    expect((await stored(page, "themes")).filter(t => t.name === "Travaux (copie)")).toHaveLength(1);
    expect((await stored(page, "tasks")).filter(t => t.title === "Choisir le carrelage")).toHaveLength(2);
    const n = [(await stored(page, "themes")).length, (await stored(page, "tasks")).length];
    const del = page.locator("#view .head [data-act=themeDel]"); await del.click(); await expect(del).toContainText("Tout supprimer"); await del.click();
    expect(await one(page, "themes", "th1")).toBeUndefined(); expect(await one(page, "tasks", "t1")).toBeUndefined();
    await page.locator(".toast.undo .tb").click();
    expect([(await stored(page, "themes")).length, (await stored(page, "tasks")).length]).toEqual(n);
    expect(await stored(page, "p:trash")).toHaveLength(0);
  });

  test("étiquettes : créer, renommer, filtrer, supprimer", async ({ page }) => {
    await go(page, "cats"); await page.locator("#view [data-act=newList]").click(); await page.locator("#f-title").fill("École"); await save(page);
    const id = (await stored(page, "lists")).at(-1).id;
    await page.locator(`#view .chip[data-v="${id}"]`).click(); await page.locator(`#view .chip[data-id="${id}"]`).click();
    await page.locator(".menu [data-act=openList]").click(); await page.locator("#f-title").fill("Collège"); await save(page);
    expect((await one(page, "lists", id)).name).toBe("Collège");
    await page.locator('#view .chip[data-v="l2"]').click(); await expect(row(page, "t1")).toBeVisible();
    await page.locator('#view .chip[data-id="l2"]').click(); await page.locator(".menu [data-act=delList]").click(); await page.locator("#layer [data-act=del]").click();
    expect(await one(page, "lists", "l2")).toBeUndefined(); expect((await one(page, "tasks", "t1")).list).toBe("");
  });

  test("habitudes et séries", async ({ page }) => {
    await go(page, "habits"); await expect(page.locator(".streak")).toContainText("2 j");
    await page.locator('.week [data-d="2026-06-17"]').click(); await expect(page.locator(".streak")).toContainText("3 j");
    await page.locator('.week [data-d="2026-06-16"]').click(); await expect(page.locator(".streak")).toContainText("1 j");
    await page.locator("#view [data-act=newHabit]:visible").click(); await page.locator("#f-title").fill("Sport"); await page.locator('#layer [data-g=days][data-v="0"]').click();
    await page.locator("#layer [data-g=vis][data-v=priv]").click(); await save(page);
    expect((await stored(page, "p:habits"))[0]).toMatchObject({ name: "Sport", days: [1, 2, 3, 4, 5, 6] });
  });

  test("famille, profil et commentaires", async ({ page }) => {
    await go(page, "fam"); await expect(page.locator(".mem")).toHaveCount(2);
    await page.locator('[data-act=famTasks][data-id=u2]').click(); await expect(row(page, "t2")).toBeVisible(); await expect(row(page, "t1")).toHaveCount(0);
    await openForm(row(page, "t2")); await page.locator("#f-cmt").fill("C'est fait"); await page.locator("#f-cmt").press("Enter");
    await expect(page.locator("#cmts .cmt")).toHaveCount(2);
    expect((await one(page, "tasks", "t2")).comments.at(-1)).toMatchObject({ by: "local", t: "C'est fait" });
    await page.keyboard.press("Escape"); await page.locator("#meBtn").click(); await page.locator("#f-title").fill("Alix"); await save(page);
    await expect(page.locator("#meBtn")).toContainText("Alix");
  });

  test("recherche globale avec / et Ctrl+K", async ({ page }) => {
    await page.keyboard.press("/"); await page.locator("#sq").fill("VOISINE"); await expect(page.locator(".srr")).toHaveCount(1);
    await page.locator("#sq").fill("pain"); await expect(page.locator(".srr")).toContainText("Marché");
    await page.keyboard.press("Escape"); await page.keyboard.press("Control+k"); await page.locator("#sq").fill("ecole");
    await openForm(page.locator(".srr").first()); await expect(page.locator("#f-title")).toHaveValue("Réunion école");
  });

  test("perso et famille : filtre et stockage séparés", async ({ page }) => {
    await go(page, "tasks");
    await page.locator('#seg [data-v=priv]').click(); await expect(page.locator("#view .row")).toHaveCount(1); await expect(row(page, "p1")).toBeVisible();
    await qopen(page); await page.locator("#qa").fill("Secret"); await page.locator("#qa").press("Enter");
    expect((await stored(page, "p:tasks")).some(t => t.title === "Secret")).toBe(true); expect((await stored(page, "tasks")).some(t => t.title === "Secret")).toBe(false);
    await page.locator('#seg [data-v=shared]').click(); await expect(row(page, "p1")).toHaveCount(0);
    await page.locator('#seg [data-v=all]').click(); await openForm(row(page, "p1")); await page.locator("#layer [data-g=vis][data-v=shared]").click(); await save(page);
    expect(await one(page, "p:tasks", "p1")).toBeUndefined(); expect((await one(page, "tasks", "p1")).title).toBe("Cadeau surprise");
  });

  test("supprimer, annuler, restaurer depuis la corbeille, vider", async ({ page }) => {
    const del = async id => { await delRow(page, row(page, id)); };
    await go(page, "tasks"); await del("t4"); expect(await one(page, "tasks", "t4")).toBeUndefined();
    await page.locator(".toast.undo .tb").click(); expect((await one(page, "tasks", "t4")).title).toBe("Repeindre le volet");
    await del("t4"); await page.locator("#setBtn").click(); await rub(page, "data");
    await page.locator("[data-act=trashRestore]").click(); expect((await one(page, "tasks", "t4")).title).toBe("Repeindre le volet"); expect(await stored(page, "p:trash")).toHaveLength(0);
    await go(page, "tasks"); await del("t6"); await page.locator("#setBtn").click(); await rub(page, "data");
    const v = page.locator("[data-act=trashEmpty]"); await v.click(); await v.click(); expect(await stored(page, "p:trash")).toHaveLength(0);
  });

  test("sauvegarde : télécharger, effacer, restaurer", async ({ page }) => {
    await page.locator("#setBtn").click(); await rub(page, "data");
    const [d] = await Promise.all([page.waitForEvent("download"), page.locator("[data-act=exportData]").click()]);
    expect(d.suggestedFilename()).toBe("planning-sauvegarde-2026-06-17.json");
    const txt = fs.readFileSync(await d.path(), "utf8"); expect(JSON.parse(txt).data.tasks).toHaveLength(8);
    await page.evaluate(() => ["tasks", "events", "themes", "p:tasks"].forEach(k => localStorage.removeItem("foyer:" + k)));
    await page.reload(); await page.locator("#setBtn").click(); await rub(page, "data"); await page.locator("[data-act=importData]").click();
    await page.locator("#impf").setInputFiles({ name: "s.json", mimeType: "application/json", buffer: Buffer.from(txt) }); await page.locator("[data-act=importRun]").click();
    await expect(page.locator(".toast")).toContainText("12 élément(s) restauré(s)");
    expect(await stored(page, "tasks")).toHaveLength(7); expect(await one(page, "p:tasks", "p1")).toBeTruthy();
  });

  test("onglets : masquer, réordonner aux flèches et à la souris", async ({ page }) => {
    await page.locator("#setBtn").click(); await rub(page, "themes"); await page.locator('[data-act=navVis][data-v=habits]').click();
    await expect(page.locator('#nav [data-v=more]')).toBeVisible(); await expect(page.locator('#nav > [data-v=habits]')).toHaveCount(0);
    await page.locator('#nav [data-v=more]').click(); await expect(page.locator('#nav .subth[data-v=habits]')).toBeVisible();
    await page.locator('[data-act=navMove][data-v=cats][data-d="-1"]').click();
    await page.evaluate(() => scrollTo(0, 0)); // l'ancienne version laissait la page se décaler
    await drag(page, page.locator('#nav [data-v=fam]'), page.locator('#nav > button').first(), 0.5, 0.1);
    const p = (await stored(page, "p:prefs"))[0]; expect(p.navHidden2 || p.navHidden).toEqual(["habits"]);
    const no = p.navOrder2 || p.navOrder; expect(no[0]).toBe("fam"); expect(p.navOrder2 ? no.indexOf("prio") < no.indexOf("cats") : no.indexOf("cats") < no.indexOf("prio")).toBe(true);
    await page.reload(); await expect(page.locator("#nav button").first()).toContainText("Famille");
  });

  test("mode clair / sombre mémorisé", async ({ page }) => {
    const b = page.locator("[data-act=theme]"), html = page.locator("html");
    await b.click(); await expect(html).toHaveAttribute("data-theme", "dark"); await page.reload(); await expect(html).toHaveAttribute("data-theme", "dark");
    await b.click(); await expect(html).toHaveAttribute("data-theme", "light");
  });

});

test("dictée vocale (micro simulé)", async ({ page }) => {
  await prepare(page);
  await page.addInitScript(() => { window.SpeechRecognition = window.webkitSpeechRecognition = class { start() { setTimeout(() => { this.onresult({ results: [[{ transcript: "rendez-vous dentiste demain à 14 h 30 priorité haute" }]] }); if (!this.continuous) this.onend(); }, 50); } stop() { setTimeout(() => this.onend(), 0); } }; });
  await page.goto("/"); await page.locator("#mic").click(); await page.clock.runFor(100);
  if (await page.locator("#mic.on").count()) { await page.locator("#mic").click(); await page.clock.runFor(100); } // dictée continue : on la coupe en réappuyant sur le micro
  await expect(page.locator("#f-title")).toHaveValue("Rendez-vous dentiste");
  await expect(page.locator("#f-due")).toHaveValue("2026-06-18"); await expect(page.locator("#f-time")).toHaveValue("14:30");
});

test("première visite : choix du profil", async ({ page }) => {
  await prepare(page, {}); await page.goto("/"); await expect(page.locator("#layer h3")).toHaveText("Bienvenue chez vous");
  await page.keyboard.press("Escape"); await expect(page.locator("#layer h3")).toBeVisible();
  await page.locator("#f-title").fill("Alice"); await save(page); await expect(page.locator("#view")).toContainText("Bonjour Alice");
});

test("corbeille : purge après 30 jours", async ({ page }) => {
  const e = (id, d) => ({ id, col: "tasks", oid: "x" + id, priv: false, data: { title: id }, title: id, at: new Date("2026-06-17T08:00:00Z").getTime() - d * 864e5, grp: id, main: true });
  await prepare(page, { ...DATA, "p:trash": [e("vieux", 31), e("recent", 29)] }); await page.goto("/");
  await expect.poll(async () => (await stored(page, "p:trash")).map(x => x.id)).toEqual(["recent"]);
});

test.describe("téléphone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  // Le doigt est simulé par le navigateur lui-même (événements tactiles et pointeur réels).
  const finger = async page => { const c = await page.context().newCDPSession(page); return (type, x, y) => c.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] }); };
  const swipe = async (page, id, dx) => {
    const f = await finger(page); await row(page, id).evaluate(e => e.scrollIntoView({ block: "center" })); await page.waitForTimeout(50); const b = await row(page, id).boundingBox(), x = b.x + b.width / 2, y = b.y + 20;
    await f("touchStart", x, y); for (let i = 1; i <= 8; i++) await f("touchMove", x + dx * i / 8, y); await f("touchEnd"); await page.clock.runFor(500);
  };

  test("glisser à droite termine, à gauche reporte à demain", async ({ page }) => {
    await prepare(page); await page.goto("/");
    await swipe(page, "t1", 130); await expect.poll(async () => (await one(page, "tasks", "t1")).done).toBe(true);
    await swipe(page, "t2", -130); await expect.poll(async () => (await one(page, "tasks", "t2")).due).toBe("2026-06-18");
    await page.locator(".toast.undo .tb").click(); expect((await one(page, "tasks", "t2")).due).toBe("2026-06-15");
  });

  test("appui long puis glisser, menus du bas", async ({ page }) => {
    await prepare(page); await page.goto("/"); await page.locator('#tabbar [data-v=tasks]').tap();
    await row(page, "t3").evaluate(e => e.scrollIntoView({ block: "center" }));
    const f = await finger(page), a = await row(page, "t4").boundingBox(), b = await row(page, "t3").boundingBox(), down = a.y > b.y;
    const x = a.x + 180, y = a.y + 22;
    await f("touchStart", x, y); await page.clock.runFor(450); await expect(page.locator(".ghost")).toBeVisible();
    const ty = down ? b.y + 4 : b.y + b.height - 4; for (let i = 1; i <= 6; i++) await f("touchMove", x, y + (ty - y) * i / 6); await f("touchEnd"); await page.clock.runFor(500);
    const o = (await one(page, "tasks", "t4")).ord - (await one(page, "tasks", "t3")).ord; expect(down ? o < 0 : o > 0).toBe(true);
    const th = page.locator("#tabbar [data-act=themesTab], #tabbar [data-act=themesMenu]"); await th.tap(); if (!(await page.locator(".menu").count())) await th.tap(); await page.locator(".menu [data-id=th3]").tap(); await expect(page.locator("#view .h1")).toContainText("Cuisine");
    await page.locator(".fab").tap(); await expect(page.locator(".menu, #layer .pgrid").first()).toBeVisible();
  });
});
