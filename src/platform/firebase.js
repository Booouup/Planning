/* Dialogue avec Firebase : comptes (Auth) et base de données (Firestore).
   Firestore garde lui-même une copie locale et les modifications faites hors ligne. */
import { initializeApp } from "@firebase/app";
import { initializeAuth, indexedDBLocalPersistence, connectAuthEmulator, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut } from "@firebase/auth";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, connectFirestoreEmulator, collection, doc, getDoc, onSnapshot, setDoc, updateDoc, deleteDoc, arrayUnion, writeBatch, Timestamp, terminate, clearIndexedDbPersistence } from "@firebase/firestore";

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // sans I, L, O, 0, 1 : faciles à confondre
const newCode = () => { let s = ""; while (s.length < 12) { const n = crypto.getRandomValues(new Uint8Array(1))[0]; if (n < 248) s += ALPHABET[n % 31]; } return s; };
export const cleanCode = s => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
const err = code => Object.assign(new Error(code), { code });
// Créer ou rejoindre un foyer demande une connexion : on n'attend pas indéfiniment.
const online = p => navigator.onLine === false ? Promise.reject(err("offline")) : Promise.race([p, new Promise((_, ko) => setTimeout(() => ko(err("offline")), 15000))]);

export async function connect(config, emulator) {
  const app = initializeApp(config);
  const auth = initializeAuth(app, { persistence: indexedDBLocalPersistence });
  auth.languageCode = "fr";
  const db = initializeFirestore(app, { ignoreUndefinedProperties: true, localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });
  if (emulator) { connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true }); connectFirestoreEmulator(db, "127.0.0.1", 8085); }
  await auth.authStateReady();
  const uid = () => auth.currentUser.uid;

  return {
    user: auth.currentUser && { uid: auth.currentUser.uid, email: auth.currentUser.email },
    onUser: f => onAuthStateChanged(auth, u => f(u ? u.uid : null)),
    signIn: (mail, pass) => online(signInWithEmailAndPassword(auth, mail, pass)),
    signUp: (mail, pass) => online(createUserWithEmailAndPassword(auth, mail, pass)),
    reset: mail => online(sendPasswordResetEmail(auth, mail)),
    async signOut() { await signOut(auth); try { await terminate(db); await clearIndexedDbPersistence(db); } catch (e) { /* un autre onglet est ouvert */ } },

    // Foyer
    async home() { const d = await getDoc(doc(db, "users", uid())); return (d.exists() && d.data().hid) || ""; },
    async createHome(name) {
      const h = doc(collection(db, "households")), b = writeBatch(db), at = Date.now();
      b.set(h, { name, owner: uid(), at }); b.set(doc(h, "access", uid()), { at, code: "" }); b.set(doc(db, "users", uid()), { hid: h.id });
      await online(b.commit()); return h.id;
    },
    async joinHome(raw) {
      const code = cleanCode(raw); if (code.length !== 12) throw err("bad-code");
      const inv = await online(getDoc(doc(db, "invites", code)));
      if (!inv.exists() || inv.data().exp.toMillis() < Date.now()) throw err("bad-code");
      const hid = inv.data().hid, b = writeBatch(db);
      b.set(doc(db, "households", hid, "access", uid()), { at: Date.now(), code }); b.set(doc(db, "users", uid()), { hid }); b.delete(inv.ref);
      await online(b.commit()); return hid;
    },
    async invite(hid) { const code = newCode(); await online(setDoc(doc(db, "invites", code), { hid, by: uid(), exp: Timestamp.fromMillis(Date.now() + 7 * 864e5) })); return code; },
    async removeMember(hid, id) {
      const b = writeBatch(db); b.delete(doc(db, "households", hid, "members", id)); b.delete(doc(db, "households", hid, "access", id));
      if (id === uid()) b.set(doc(db, "users", id), { hid: "" });
      await online(b.commit());
    },
    forgetHome: () => setDoc(doc(db, "users", uid()), { hid: "" }),
    watchHome(hid, info, lost) {
      onSnapshot(doc(db, "households", hid), d => { if (d.exists()) info(d.data()); }, () => {});
      onSnapshot(doc(db, "households", hid, "access", uid()), { includeMetadataChanges: true }, d => { if (!d.exists() && !d.metadata.fromCache) lost(); }, () => {});
    },

    // Données
    listen: (path, f) => onSnapshot(collection(db, path), { includeMetadataChanges: true }, s =>
      f(s.docs.map(d => ({ id: d.id, ...d.data() })), { fresh: !s.metadata.fromCache, pending: s.metadata.hasPendingWrites ? Math.max(1, s.docs.filter(d => d.metadata.hasPendingWrites).length) : 0 }), () => {}),
    set: (path, id, data) => setDoc(doc(db, path, id), data),
    update: (path, id, patch) => updateDoc(doc(db, path, id), patch),
    append: (path, id, field, value) => updateDoc(doc(db, path, id), { [field]: arrayUnion(value) }),
    remove: (path, id) => deleteDoc(doc(db, path, id)),
  };
}
