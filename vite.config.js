import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { defineConfig } from "vite";

// Écrit dist/sw.js avec la liste exacte des fichiers et un numéro de version calculé sur leur contenu.
function serviceWorker() {
  let out;
  return {
    name: "planning-service-worker",
    apply: "build",
    configResolved(c) { out = path.resolve(c.root, c.build.outDir); },
    closeBundle() {
      const tpl = fs.readFileSync("src/pwa/sw.js", "utf8"), hash = crypto.createHash("sha256").update(tpl);
      const files = fs.readdirSync(out, { recursive: true, withFileTypes: true })
        .filter(f => f.isFile() && f.name !== "sw.js" && !f.name.startsWith("licences"))
        .map(f => path.relative(out, path.join(f.parentPath, f.name)).split(path.sep).join("/")).sort();
      files.forEach(f => hash.update(f).update(fs.readFileSync(path.join(out, f))));
      const list = files.map(f => (f === "index.html" ? "./" : "./" + f));
      fs.writeFileSync(path.join(out, "sw.js"), tpl.replace('"planning-__VERSION__"', JSON.stringify("planning-" + hash.digest("hex").slice(0, 12))).replace("= __FILES__", "= " + JSON.stringify(list)));
    },
  };
}

// Maquette seulement (npm run maquette) : chaque remarque est ajoutée à un fichier temporaire, que Claude surveille.
function remarques() {
  const file = path.join(os.tmpdir(), "planning-remarques.jsonl");
  return {
    name: "planning-remarques",
    apply: "serve",
    configureServer(server) {
      // Servie telle quelle, pour ne pas se recharger (et perdre la saisie) à chaque modification de Planning.
      server.middlewares.use("/maquette", (q, r) => { r.setHeader("Content-Type", "text/html; charset=utf-8"); r.end(fs.readFileSync("tools/maquette.html")); });
      server.middlewares.use("/__remarque", (q, r) => {
        // Seule la maquette elle-même peut écrire, pas un autre site ouvert dans le navigateur.
        if (q.method !== "POST" || q.headers.origin !== "http://" + q.headers.host || !/^localhost:/.test(q.headers.host)) { r.statusCode = 403; return r.end(); }
        let b = ""; q.on("data", c => { b += c; if (b.length > 10000) q.destroy(); });
        q.on("end", () => { try { fs.appendFileSync(file, JSON.stringify(JSON.parse(b)) + "\n"); r.statusCode = 204; } catch (e) { r.statusCode = 400; } r.end(); });
      });
    },
  };
}

const VERSION = JSON.parse(fs.readFileSync(new URL("./package.json", import.meta.url), "utf8")).version;

export default defineConfig({
  // Numéro de version, affiché dans les Réglages
  define: { __APP_VERSION__: JSON.stringify(VERSION) },
  // Chemins relatifs : la même version servira au site, à Tauri et à Capacitor.
  base: "./",
  plugins: [serviceWorker(), remarques()],
  build: {
    target: "es2022",
    // Les styles sont gardés tels quels pour ne rien changer à l'apparence.
    cssMinify: false,
  },
});
