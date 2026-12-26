// Hvor lang tid tager en hel tidslinje uden JIT, som på telefonen?  node --jitless widget-tid.mjs
import fs from "node:fs";
const K = "/root/.claude/skills/synced/11a1b459-43ba-4244-b032-fa08db028ed2_145d2a2f-083a-4b73-89fa-67056986ef81/iphone-widget-builder/checker/", hent = n => import(K + n);
const { CanvasHost } = await hent("canvas-host.mjs"), { withParts } = await hent("painted-parts.mjs"), { Runtime } = await hent("runtime.mjs"), { REFERENCE } = await hent("sizes.mjs");
const kode = fs.readFileSync("/home/claude/widget-dagens-ord/widget.js", "utf8"), W = "/home/claude/sinan-polat.github.io/dars/w/", ids = ["b-lamma", "o-mala", "f-sur", "f-istihsan", "s-asbahta"];
const motor = new Runtime(kode.includes("// PARTS") ? kode : withParts(kode), { CanvasHost, hosts: new Set(["portfolio.sinanp.dk"]), location: false });
const stand = JSON.stringify({ ord: ids.map(i => JSON.parse(fs.readFileSync(W + i + ".json", "utf8"))), fra: 20814 });
for (let gang = 0; gang < 2; gang++) for (const f of ["small", "medium", "large", "extraLarge"]) {
  const [width, height] = REFERENCE[f], t = performance.now();
  const l = motor.timeline(stand, { family: f, width, height, now: Date.parse("2026-12-27T10:00:00+01:00"), isPreview: false, locale: "da-DK", timeZone: "Europe/Copenhagen", units: {}, process: "widget", largeText: false }, true);
  console.log(gang ? "anden gang" : "første gang", f, l.length, "billeder", Math.round(performance.now() - t), "ms");
}
