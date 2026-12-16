/* Compte et foyer de cet appareil. Sans projet Firebase configuré, tout reste en mode local. */
import { emulator, firebaseConfig } from "../config/firebase.js";

const KEY = "foyer:session";
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
const write = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };
/* Message affiché après le rechargement de la page */
export const later = msg => { try { sessionStorage.setItem("foyer:msg", msg); } catch (e) {} };
export const takeLater = () => { try { const m = sessionStorage.getItem("foyer:msg"); sessionStorage.removeItem("foyer:msg"); return m; } catch (e) { return null; } };

export const Cloud = {
  on: !!firebaseConfig, api: null, user: null, hid: "", name: "", owner: "", busy: false,
  get ready() { return !!(this.user && this.hid); },
  get isOwner() { return !!this.user && this.owner === this.user.uid; },

  async init() {
    if (!this.on) return;
    const { connect } = await import("./firebase.js");
    this.api = await connect(firebaseConfig, emulator); this.user = this.api.user;
    // Connexion ou déconnexion dans un autre onglet : on repart proprement.
    const me = this.user ? this.user.uid : null;
    this.api.onUser(u => { if (u !== me && !this.busy) location.reload(); });
    if (!this.user) return;
    // Le foyer est mémorisé sur l'appareil, pour démarrer sans attendre le réseau.
    const s = read(); this.hid = s.uid === this.user.uid && s.hid ? s.hid : await this.api.home();
    if (this.hid) write({ uid: this.user.uid, hid: this.hid });
  },
  watch(changed) {
    this.api.watchHome(this.hid, d => { this.name = d.name; this.owner = d.owner; changed(); }, async () => {
      if (this.busy) return; this.busy = true; write({});
      try { await this.api.forgetHome(); } catch (e) {}
      later("Vous ne faites plus partie de ce foyer."); location.reload();
    });
  },
  /* Exécute une opération de compte puis recharge l'application dans son nouvel état */
  async run(f) { this.busy = true; try { await f(this.api); } catch (e) { this.busy = false; throw e; } location.reload(); },
  enter(hid) { write({ uid: this.user.uid, hid }); },
  forget() { write({}); },
};

export function cloudError(e) {
  const c = String((e && e.code) || "");
  if (c === "offline" || c.includes("network")) return "Il faut une connexion Internet pour cette action.";
  if (c.includes("admin-restricted") || c.includes("operation-not-allowed")) return "Les inscriptions sont fermées. Demandez à la personne qui gère Planning de les rouvrir.";
  if (c === "bad-code" || c === "permission-denied") return "Ce code n'est pas valable : il est faux, déjà utilisé ou expiré.";
  if (c.includes("email-already")) return "Un compte existe déjà avec cet e-mail : connectez-vous.";
  if (c.includes("weak-password")) return "Choisissez un mot de passe d'au moins 8 caractères.";
  if (c.includes("invalid-email")) return "Cet e-mail n'est pas valable.";
  if (c.includes("too-many")) return "Trop d'essais. Patientez quelques minutes.";
  if (/invalid-credential|wrong-password|user-not-found|user-disabled/.test(c)) return "E-mail ou mot de passe incorrect.";
  return "L'opération a échoué. Réessayez dans un instant.";
}
