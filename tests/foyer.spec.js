/* Comptes, foyer et synchronisation entre deux personnes, sur le simulateur Firebase. */
import { test as base, expect } from "@playwright/test";
import { DATA } from "./helpers.js";

const PASS = "essai-local-123";
const mail = n => n + "-" + Math.random().toString(36).slice(2, 10) + "@test.invalid";
const test = base.extend({
  // Un « appareil » : navigateur séparé, avec ses propres données
  device: async ({ browser }, use) => {
    const all = [], errors = [];
    await use(async (seed = {}) => {
      const c = await browser.newContext(), p = await c.newPage(); all.push(c); p.on("pageerror", e => errors.push(String(e)));
      await p.addInitScript(d => { if (sessionStorage.getItem("seeded")) return; sessionStorage.setItem("seeded", "1"); for (const k in d) localStorage.setItem("foyer:" + k, JSON.stringify(d[k])); }, seed);
      await p.goto("/"); return p;
    });
    for (const c of all) await c.close();
    expect(errors).toEqual([]);
  },
});

const live = p => expect(p.locator("#sync")).toHaveText("Partagé en direct");
async function auth(p, m, up) {
  await p.locator('#layer [data-act=account], #meBtn:has-text("Mon profil")').first().waitFor();
  if (await p.locator("#layer [data-act=account]").count()) await p.locator("#layer [data-act=account]").click(); else { await p.locator("#setBtn").click(); await p.locator("#accsec [data-act=account]").click(); }
  if (up) await p.locator("[data-act=authMode]").click();
  await p.locator("#a-mail").fill(m); await p.locator("#a-pass").fill(PASS); await p.locator("[data-act=authGo]").click();
}
const profile = async (p, n) => { await expect(p.locator("#layer h3")).toHaveText("Bienvenue chez vous"); await p.locator("#f-title").fill(n); await p.locator("[data-act=saveProfile]").click(); await expect(p.locator("#meBtn")).toContainText(n); };
async function alice(p, m = mail("alice")) {
  await expect(p.locator("#view .h1")).toBeVisible(); await auth(p, m, true);
  await expect(p.locator("#layer h3")).toHaveText("Votre foyer"); await p.locator("#h-name").fill("Les Martin"); await p.locator("[data-act=homeGo]").click();
  await profile(p, "Alice"); await live(p); return m;
}
async function bruno(a, b, m = mail("bruno")) {
  await a.locator("#nav [data-v=fam]").click(); await a.locator("[data-act=invite]").click(); const code = await a.locator("#invcode").textContent(); await a.locator("#layer [data-act=closeModal]").click();
  await auth(b, m, true); await b.locator("[data-act=homeMode][data-v=join]").click(); await b.locator("#h-code").fill(code.toLowerCase()); await b.locator("[data-act=homeGo]").click();
  await profile(b, "Bruno"); await live(b); return m;
}
const quick = async (p, t) => { await p.locator("#qa").fill(t); await p.locator("#qa").press("Enter"); };
const tasks = p => p.locator("#nav [data-v=tasks]").click();
const item = (p, t) => p.locator("#view .row.it", { hasText: t });
const offline = async (p, on) => { await p.context().setOffline(on); await expect(p.locator("#sync")).toContainText(on ? "Hors ligne" : "Partagé en direct"); };

test("partage entre deux comptes, élément personnel invisible", async ({ device }) => {
  const a = await device(), b = await device(); await alice(a); await bruno(a, b);
  await expect(a.locator(".mem")).toHaveCount(2); await tasks(a); await tasks(b);
  await quick(a, "Acheter du pain"); await expect(item(b, "Acheter du pain")).toBeVisible();
  await item(b, "Acheter du pain").locator(".chk").click(); await expect(item(a, "Acheter du pain")).toHaveCount(0);
  await a.locator("#seg [data-v=priv]").click(); await quick(a, "Cadeau de Bruno"); await expect(item(a, "Cadeau de Bruno")).toBeVisible(); await live(a);
  await quick(b, "Repère"); await a.locator("#seg [data-v=all]").click(); await expect(item(a, "Repère")).toBeVisible();
  await b.reload(); await live(b); await tasks(b); await expect(item(b, "Repère")).toBeVisible(); await expect(item(b, "Cadeau de Bruno")).toHaveCount(0);
  // Famille → Perso : l'élément disparaît chez l'autre
  await item(a, "Repère").click(); await a.locator("#layer [data-g=vis][data-v=priv]").click(); await a.locator("#layer [data-act=saveTask]").click(); await expect(item(b, "Repère")).toHaveCount(0);
});

test("même compte sur deux appareils", async ({ device }) => {
  const a = await device(), c = await device(), m = await alice(a); await auth(c, m, false); await live(c); await expect(c.locator("#meBtn")).toContainText("Alice");
  await c.locator("#seg [data-v=priv]").click(); await quick(c, "Recharger le téléphone"); await tasks(a); await expect(item(a, "Recharger le téléphone")).toBeVisible();
  await a.locator("#setBtn").click(); await a.locator("[data-act=navVis][data-v=habits]").click(); await expect(c.locator("#nav > [data-v=habits]")).toHaveCount(0);
});

test("hors ligne : réouverture, modifications, resynchronisation", async ({ device }) => {
  const a = await device(), b = await device(); await alice(a); await bruno(a, b); await tasks(b);
  await quick(a, "Avant la coupure"); await expect(item(b, "Avant la coupure")).toBeVisible();
  await a.waitForFunction(() => !!navigator.serviceWorker.controller); await offline(a, true);
  await a.reload(); await expect(a.locator("#sync")).toContainText("Hors ligne"); await tasks(a); await expect(item(a, "Avant la coupure")).toBeVisible();
  await quick(a, "Écrit dans le train"); await expect(item(a, "Écrit dans le train")).toBeVisible(); await expect(a.locator("#sync")).toHaveText("Hors ligne · 1 en attente");
  await a.reload(); await tasks(a); await expect(item(a, "Écrit dans le train")).toBeVisible(); await expect(a.locator("#sync")).toHaveText("Hors ligne · 1 en attente");
  await expect(item(b, "Écrit dans le train")).toHaveCount(0);
  await a.context().setOffline(false); await expect(item(b, "Écrit dans le train")).toBeVisible({ timeout: 30000 }); await live(a);
});

test("conflits : champs différents et commentaires simultanés sont conservés", async ({ device }) => {
  const a = await device(), b = await device(); await alice(a); await bruno(a, b); await tasks(a); await tasks(b);
  await quick(a, "Dentiste"); await expect(item(b, "Dentiste")).toBeVisible(); await live(a);
  await offline(a, true); await offline(b, true);
  await item(a, "Dentiste").click(); await a.locator("#f-title").fill("Dentiste de Léa"); await a.locator("#layer [data-act=saveTask]").click();
  await item(b, "Dentiste").click(); await b.locator("#f-time").fill("17:15"); await b.locator("#f-due").fill("2030-01-10"); await b.locator("#layer [data-act=saveTask]").click();
  for (const [p, t] of [[a, "Carte vitale"], [b, "Je l'emmène"]]) { await item(p, "Dentiste").click(); await p.locator("#f-cmt").fill(t); await p.locator("#f-cmt").press("Enter"); await p.keyboard.press("Escape"); }
  await a.context().setOffline(false); await b.context().setOffline(false);
  for (const p of [a, b]) { await expect(item(p, "Dentiste de Léa")).toContainText("17:15", { timeout: 30000 }); await item(p, "Dentiste de Léa").click(); await expect(p.locator("#cmts .cmt")).toHaveCount(2); await p.keyboard.press("Escape"); }
});

test("formulaire resté ouvert : n'écrase pas le changement de l'autre", async ({ device }) => {
  const a = await device(), b = await device(); await alice(a); await bruno(a, b); await tasks(a); await tasks(b); await quick(a, "Valise"); await expect(item(b, "Valise")).toBeVisible();
  await item(a, "Valise").click(); await item(b, "Valise").click(); await b.locator("#f-title").fill("Valise de ski"); await b.locator("#layer [data-act=saveTask]").click(); await expect(item(a, "Valise de ski")).toBeAttached();
  await a.locator("#f-notes").fill("Penser aux gants"); await a.locator("#layer [data-act=saveTask]").click();
  await expect(async () => { await b.keyboard.press("Escape"); await item(b, "Valise de ski").click(); await expect(b.locator("#f-notes")).toHaveValue("Penser aux gants", { timeout: 500 }); }).toPass();
});

test("fiche ouverte : le commentaire de l'autre apparaît en direct", async ({ device }) => {
  const a = await device(), b = await device(); await alice(a); await bruno(a, b); await tasks(a); await tasks(b); await quick(a, "Piscine"); await item(b, "Piscine").click(); await b.locator("#f-cmt").fill("J'écr");
  await item(a, "Piscine").click(); await a.locator("#f-cmt").fill("Prendre les lunettes"); await a.locator("#f-cmt").press("Enter"); await expect(a.locator("#cmts .cmt")).toHaveCount(1);
  await expect(b.locator("#cmts .cmt")).toContainText("Prendre les lunettes"); await expect(b.locator("#f-cmt")).toHaveValue("J'écr"); await expect(b.locator("#f-cmt")).toBeFocused();
});

test("saisie en cours conservée quand l'autre modifie", async ({ device }) => {
  const a = await device(), b = await device(); await alice(a); await bruno(a, b); await tasks(a); await quick(a, "liste : Marché"); const add = a.locator("#view .liadd"); await add.fill("Pom"); await quick(b, "Autre chose");
  await expect(item(a, "Autre chose")).toBeVisible(); await expect(add).toHaveValue("Pom"); await expect(add).toBeFocused();
});

test("suppression et restauration depuis la corbeille", async ({ device }) => {
  const a = await device(), b = await device(); await alice(a); await bruno(a, b); await tasks(a); await tasks(b); await quick(a, "À jeter"); await expect(item(b, "À jeter")).toBeVisible();
  const d = item(a, "À jeter").locator(".rdel"); await d.click(); await d.click(); await expect(item(b, "À jeter")).toHaveCount(0);
  await a.locator("#setBtn").click(); await a.locator("[data-act=trashRestore]").click(); await expect(item(b, "À jeter")).toBeVisible();
});

test("reprise des données locales après création du compte", async ({ device }) => {
  const a = await device(DATA); await alice(a); await expect(a.locator("#layer h3")).toHaveText("Reprendre vos données ?"); await a.locator("[data-act=moveGo]").click(); await expect(a.locator(".toast")).toContainText("repris");
  await tasks(a); await expect(item(a, "Appeler le plombier")).toBeVisible(); await expect(item(a, "Cadeau surprise")).toContainText("Perso");
  await a.locator("#nav [data-v=habits]").click(); await expect(a.locator(".hab")).toContainText("Lire 15 minutes"); await live(a);
  await a.reload(); await live(a); await expect(a.locator("#layer .scrim")).toHaveCount(0); expect(await a.evaluate(() => [localStorage.getItem("foyer:tasks"), !!localStorage.getItem("foyer:copie:tasks")])).toEqual([null, true]);
});

test("retirer un membre : il perd l'accès tout de suite", async ({ device }) => {
  const a = await device(), b = await device(); await alice(a); await bruno(a, b); await quick(a, "Dossier secret"); await a.locator("#nav [data-v=fam]").click();
  await a.locator("[data-act=memberDel]").click(); await a.locator("#layer [data-act=memberDel]").click(); await expect(a.locator(".mem")).toHaveCount(1);
  await expect(b.locator("#layer h3")).toHaveText("Votre foyer"); await expect(b.locator("#view")).not.toContainText("Dossier secret");
});

test("déconnexion, erreurs de connexion, mot de passe oublié", async ({ device }) => {
  const a = await device(), m = await alice(a); await quick(a, "Privé ?"); await live(a); await a.locator("#setBtn").click(); await a.locator("[data-act=signOut]").click();
  await expect(a.locator("#sync")).toHaveText("Mode local, non partagé"); await expect(a.locator("#layer h3")).toHaveText("Bienvenue chez vous"); await expect(a.locator("#view")).not.toContainText("Privé ?");
  await a.locator("#layer [data-act=account]").click(); await a.locator("#a-mail").fill(m); await a.locator("#a-pass").fill("mauvais-mdp"); await a.locator("[data-act=authGo]").click(); await expect(a.locator(".toast")).toContainText("incorrect");
  await a.locator("[data-act=authReset]").click(); await expect(a.locator(".toast")).toContainText("lien vient d'être envoyé");
  await a.locator("#a-pass").fill(PASS); await a.locator("#a-pass").press("Enter"); await live(a); await expect(a.locator("#meBtn")).toContainText("Alice");
});

test("inscriptions fermées : message clair", async ({ device }) => {
  const a = await device(); await a.route(/accounts:signUp/, r => r.fulfill({ status: 400, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify({ error: { code: 400, message: "ADMIN_ONLY_OPERATION" } }) }));
  await auth(a, mail("inconnu"), true); await expect(a.locator(".toast")).toContainText("inscriptions sont fermées");
});

test("code d'invitation faux : message clair", async ({ device }) => {
  const b = await device(); await auth(b, mail("bruno"), true); await b.locator("[data-act=homeMode][data-v=join]").click(); await b.locator("#h-code").fill("AAAA-BBBB-CCCC"); await b.locator("[data-act=homeGo]").click(); await expect(b.locator(".toast")).toContainText("n'est pas valable");
});
