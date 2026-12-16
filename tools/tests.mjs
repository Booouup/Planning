/* Lance tous les tests : fabrique l'application de test, démarre le simulateur Firebase local, puis Playwright.
   Rien ne touche au vrai projet Firebase. Utilisation : npm test, ou npm test -- nom-du-test */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";

const win = process.platform === "win32", tmp = path.join(os.tmpdir(), "planning-build");
const run = cmd => { const r = spawnSync(cmd, { shell: true, stdio: "inherit", env: { ...process.env, NO_COLOR: undefined } }); if (r.status) process.exitCode = r.status; return !r.status; };
// Le simulateur est rangé hors du projet, pour ne pas alourdir OneDrive.
const local = path.join(os.homedir(), "planning-outils", "node_modules", ".bin", win ? "firebase.cmd" : "firebase");
const firebase = fs.existsSync(local) ? `"${local}"` : "firebase";
const args = process.argv.slice(2).map(a => (/\s/.test(a) ? `\\"${a}\\"` : a)).join(" ");

if (run(`npx vite build --logLevel warn --mode test --outDir "${path.join(tmp, "local")}" --emptyOutDir`) &&
    run(`npx vite build --logLevel error --mode emulateur --outDir "${path.join(tmp, "emu")}" --emptyOutDir`))
  run(`${firebase} emulators:exec --project demo-planning --only auth,firestore "npx playwright test ${args}"`);
for (const f of ["firestore-debug.log", "firebase-debug.log"]) fs.rmSync(f, { force: true });
