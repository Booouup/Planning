/* Règles de sécurité : on parle directement au serveur (simulé), sans passer par l'application. */
import { test, expect } from "@playwright/test";

const DB = "http://127.0.0.1:8085/v1/projects/demo-planning/databases/(default)/documents", ROOT = "projects/demo-planning/databases/(default)/documents/";
const rnd = (n = 12) => Array.from({ length: n }, () => "ABCDEFGHJKMNPQRSTUVWXYZ23456789"[Math.random() * 31 | 0]).join("");

async function account() {
  const r = await fetch("http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: rnd() + "@test.invalid", password: "essai-" + rnd(), returnSecureToken: true }) });
  const j = await r.json(); return { uid: j.localId, token: j.idToken };
}
const val = v => typeof v === "string" ? { stringValue: v } : typeof v === "number" ? { integerValue: v } : v instanceof Date ? { timestampValue: v.toISOString() } : { booleanValue: v };
const fields = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, val(v)]));
const head = u => ({ "Content-Type": "application/json", ...(u ? { Authorization: "Bearer " + u.token } : {}) });
const read = async (u, p) => (await fetch(DB + "/" + p, { headers: head(u) })).status;
// Écriture groupée : { chemin: données } ; null = suppression
const write = async (u, o) => (await fetch(DB + ":commit", { method: "POST", headers: head(u), body: JSON.stringify({ writes: Object.entries(o).map(([p, d]) => d ? { update: { name: ROOT + p, fields: fields(d) } } : { delete: ROOT + p }) }) })).status;

async function home() {
  const a = await account(), h = "households/" + rnd(20), hid = h.split("/")[1];
  expect(await write(a, { [h]: { name: "Maison", owner: a.uid, at: 1 }, [`${h}/access/${a.uid}`]: { at: 1, code: "" }, [`users/${a.uid}`]: { hid } })).toBe(200);
  const invite = async (by = a, days = 7) => { const c = rnd(); return { c, s: await write(by, { ["invites/" + c]: { hid, by: by.uid, exp: new Date(Date.now() + days * 864e5) } }) }; };
  const join = (u, c) => write(u, { [`${h}/access/${u.uid}`]: { at: 1, code: c }, ["invites/" + c]: null });
  return { a, h, hid, invite, join };
}

test("éléments personnels : invisibles pour tous les autres, même du foyer", async () => {
  const { a, h, invite, join } = await home(), b = await account(); await join(b, (await invite()).c);
  const p = `users/${a.uid}/tasks/secret`; expect(await write(a, { [p]: { title: "Cadeau" } })).toBe(200); expect(await read(a, p)).toBe(200);
  for (const u of [b, await account(), null]) { expect(await read(u, p)).toBe(403); expect(await read(u, `users/${a.uid}/tasks`)).toBe(403); expect(await read(u, `users/${a.uid}`)).toBe(403); expect(await write(u, { [p]: { title: "x" } })).toBe(403); expect(await write(u, { [p]: null })).toBe(403); }
  expect(await read(b, h)).toBe(200);
});

test("éléments partagés : réservés aux membres du foyer", async () => {
  const { a, h, invite, join } = await home(), b = await account(), x = await account(); await join(b, (await invite()).c);
  for (const c of ["tasks", "lists", "themes", "events", "habits", "checks"]) {
    const p = `${h}/${c}/1`; expect(await write(b, { [p]: { title: "Pain" } })).toBe(200); expect(await read(a, p)).toBe(200); expect(await read(a, `${h}/${c}`)).toBe(200);
    for (const u of [x, null]) { expect(await read(u, p)).toBe(403); expect(await read(u, `${h}/${c}`)).toBe(403); expect(await write(u, { [p]: null })).toBe(403); }
  }
  for (const u of [x, null]) { expect(await read(u, h)).toBe(403); expect(await read(u, h + "/access")).toBe(403); expect(await read(u, h + "/members")).toBe(403); }
  expect(await read(x, "households")).toBe(403); expect(await write(a, { [h + "/autre/1"]: { a: 1 } })).toBe(403);
});

test("invitation : code unique, limité dans le temps, propre à un foyer", async () => {
  const { a, h, hid, invite, join } = await home(), other = await home(), x = await account(), y = await account();
  expect(await write(x, { [`${h}/access/${x.uid}`]: { at: 1, code: "" } })).toBe(403);
  expect(await join(x, rnd())).toBe(403);                                        // code inventé
  const { c } = await invite();
  expect(await write(x, { [`${h}/access/${x.uid}`]: { at: 1, code: c } })).toBe(403); // sans consommer le code
  expect(await write(x, { [`${other.h}/access/${x.uid}`]: { at: 1, code: c }, ["invites/" + c]: null })).toBe(403); // pour un autre foyer
  expect(await write(x, { [`${h}/access/${y.uid}`]: { at: 1, code: c }, ["invites/" + c]: null })).toBe(403); // pour quelqu'un d'autre
  expect(await write(x, { ["invites/" + c]: null })).toBe(403);
  expect(await join(x, c)).toBe(200); expect(await join(y, c)).toBe(403);        // une seule fois
  expect(await join(y, (await invite(a, -1)).c)).toBe(403);                      // expiré
  expect((await invite(a, 30)).s).toBe(403);                                     // durée excessive
  expect(await write(y, { ["invites/" + rnd()]: { hid, by: y.uid, exp: new Date(Date.now() + 864e5) } })).toBe(403); // non membre
  expect(await read(y, "invites")).toBe(403); expect(await read(null, "invites/" + c)).toBe(403);
});

test("foyer : propriétaire, départ, retrait d'un membre", async () => {
  const { a, h, invite, join } = await home(), b = await account(), x = await account(); await join(b, (await invite()).c);
  expect(await write(x, { [h]: { name: "Pris", owner: x.uid, at: 1 }, [`${h}/access/${x.uid}`]: { at: 1, code: "" } })).toBe(403); // foyer existant
  expect(await write(b, { [h]: { name: "Maison", owner: b.uid, at: 1 } })).toBe(403); expect(await write(b, { [`${h}/access/${a.uid}`]: null })).toBe(403);
  expect(await write(a, { [`${h}/access/${a.uid}`]: null })).toBe(403);
  expect(await write(b, { [`${h}/members/${a.uid}`]: { name: "Faux" } })).toBe(403); expect(await write(b, { [`${h}/members/${b.uid}`]: { name: "Bruno" } })).toBe(200);
  const spare = await invite(b);
  expect(await write(a, { [`${h}/members/${b.uid}`]: null, [`${h}/access/${b.uid}`]: null })).toBe(200);
  expect(await read(b, h + "/tasks")).toBe(403); expect(await join(b, spare.c)).toBe(403); // un membre retiré ne revient pas avec un code gardé de côté
});
