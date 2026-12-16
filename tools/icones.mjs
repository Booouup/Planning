/* Fabrique les icônes de l'application à partir du dessin d'origine (P italique, point jade).
   À relancer seulement si le dessin change : node tools/icones.mjs (sous Windows ou Mac, police Georgia). */
import fs from "node:fs";
import { chromium } from "@playwright/test";

const out = new URL("../public/icons/", import.meta.url);
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage();
// plein : fond jusqu'aux bords (le téléphone découpe lui-même la forme) ; echelle : marge de sécurité autour du dessin.
for (const [name, size, plein, echelle] of [["icon-192", 192, false, 1], ["icon-512", 512, false, 1], ["maskable-512", 512, true, 0.8], ["apple-touch-icon", 180, true, 0.94]]) {
  const url = await page.evaluate(([size, plein, echelle]) => {
    const c = document.createElement("canvas"); c.width = c.height = size;
    const x = c.getContext("2d"); x.scale(size / 256, size / 256);
    x.fillStyle = "#13151A"; x.beginPath(); if (plein) x.rect(0, 0, 256, 256); else x.roundRect(8, 8, 240, 240, 56); x.fill();
    x.translate(128, 128); x.scale(echelle, echelle); x.translate(-128, -128);
    x.fillStyle = "#4FD1AE"; x.beginPath(); x.arc(192, 68, 14, 0, 7); x.fill();
    x.fillStyle = "#EDEEF1"; x.font = "italic 172px Georgia,serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("P", 122, 136);
    return c.toDataURL("image/png");
  }, [size, plein, echelle]);
  fs.writeFileSync(new URL(name + ".png", out), Buffer.from(url.split(",")[1], "base64"));
}
await browser.close();
