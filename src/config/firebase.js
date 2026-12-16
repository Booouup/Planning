/* Adresse du projet Firebase. Ces valeurs ne sont pas secrètes : la protection vient des règles (firestore.rules).
   Tant que la valeur est null, Planning fonctionne en mode local, sans compte.
   À remplacer par le bloc donné par la console Firebase, par exemple :
   { apiKey: "…", authDomain: "…", projectId: "…", appId: "…" } */
const PROJET = {
  apiKey: "AIzaSyBlEiswJz1atwxlxr4p1YQOOJCucnSKxRE",
  authDomain: "planning-famille-82ebd.firebaseapp.com",
  projectId: "planning-famille-82ebd",
  appId: "1:42598966722:web:fc4c3e6a4cc747c016625b",
};

const mode = import.meta.env.MODE;
export const emulator = mode === "emulateur";
export const firebaseConfig = emulator ? { apiKey: "demo", authDomain: "demo-planning.firebaseapp.com", projectId: "demo-planning" } : mode === "test" ? null : PROJET;
