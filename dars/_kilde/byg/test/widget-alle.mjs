// Tegner widgetten med ALLE ord i alle størrelser med kontrolværktøjets egen motor, og melder ord der løber ud, ligger oven i hinanden eller er svære at læse.
// node widget-alle.mjs <mappe med art.js, laes.txt og sample.js> [hvert n'te ord] [billede.png antal kolonner id,id,id…]
import fs from "node:fs";
import path from "node:path";
const FAERDIGHED = "/root/.claude/skills/synced/11a1b459-43ba-4244-b032-fa08db028ed2_145d2a2f-083a-4b73-89fa-67056986ef81/iphone-widget-builder/checker/";
const hent = navn => import(FAERDIGHED + navn);
const { costOf, percentOfBudget, refusalOf } = await hent("canvas-cost.mjs");
const { decode } = await hent("canvas-decode.mjs");
const { CanvasHost } = await hent("canvas-host.mjs");
const { canvasImage, drawings, textProblems } = await hent("canvas.mjs");
const { walk } = await hent("node.mjs");
const { guidelineLines, sceneOf } = await hent("painted-guidelines.mjs");
const { measureScene } = await hent("painted-legibility.mjs");
const { withParts } = await hent("painted-parts.mjs");
const { pngOf } = await hent("png.mjs");
const { freeFontWidths, icons, loadProfiles } = await hent("profiles.mjs");
const { skillFile } = await hent("root.mjs");
const { Runtime } = await hent("runtime.mjs");
const { REFERENCE } = await hent("sizes.mjs");
const { asRoot } = await hent("styling.mjs");

const [mappe, spring = "1", billede, kolonner, udvalg] = process.argv.slice(2);
const W = "/home/claude/sinan-polat.github.io/dars/w/";
const ART = fs.readFileSync(path.join(mappe, "art.js"), "utf8");
const proeve = fs.readFileSync(path.join(mappe, "sample.js"), "utf8");
const glyf = proeve.match(/const GLYF = .*\n/)[0], laes = fs.readFileSync(path.join(mappe, "laes.txt"), "utf8");
const kode = `var small, medium, tall;
${skillFile("checker/painted-art.js").replace("// ART", () => ART)}
${glyf}
${laes}
widget = { layout: 2, initialState: {}, render(ctx) {
  const d = saet(JSON.parse(ctx.state.raa));
  return ZStack({ align: "topLeading", fullBleed: true, containerBackground: GROUND }, Canvas((c, w, h) => { picture(c, w, h, d); }));
} };`;
const motor = new Runtime(withParts(kode), { CanvasHost, hosts: new Set, location: false });
const RAMMER = { small: "small", medium: "medium", large: "large", tall: "extraLarge" };
const saet = { scheme: "light", art: icons(), widthOf: freeFontWidths(), profile: loadProfiles().profiles[0], hasTime: true };
function tegn(id, ramme) {
  const [width, height] = REFERENCE[RAMMER[ramme]], size = { family: RAMMER[ramme], width, height };
  const ctx = { ...size, now: Date.now(), isPreview: false, locale: "da-DK", timeZone: "Europe/Copenhagen", units: {}, process: "app", largeText: false };
  const [{ tree }] = motor.timeline(JSON.stringify({ raa: fs.readFileSync(W + id + ".json", "utf8") }), ctx, true);
  let hash; walk(tree, ({ props }) => { hash ??= props.drawing; });
  const tegning = drawings.get(hash), pris = costOf(decode(tegning.ops).items, tegning);
  return { hash, width, height, procent: percentOfBudget(pris), afvist: refusalOf([pris]), fejl: textProblems(tegning).map(([, l]) => l), scene: sceneOf(asRoot(tree, false), size, ctx.now) };
}
const alle = Object.values(JSON.parse(fs.readFileSync(W + "liste.json", "utf8"))).flat();
if (billede) {
  const ids = udvalg.split(","), kol = Number(kolonner), rammer = (process.argv[7] ?? "small").split(","), skala = Number(process.argv[8] ?? 1); let krop = "", x = 10, y = 10, raekke = 0, b = 0, n = 0;
  for (const id of ids) for (const ramme of rammer) {
    const t = tegn(id, ramme), bw = t.width * skala, bh = t.height * skala;
    if (n && n % kol === 0) { x = 10; y += raekke + 10; raekke = 0; }
    krop += `<g transform="translate(${x} ${y}) scale(${skala})"><clipPath id="k${n}"><rect width="${t.width}" height="${t.height}" rx="26"/></clipPath><image clip-path="url(#k${n})" width="${t.width}" height="${t.height}" href="${canvasImage(t.hash, Math.ceil(skala), { hasTime: true })}"/></g>`;
    x += bw + 10; raekke = Math.max(raekke, bh); b = Math.max(b, x); n++;
  }
  fs.writeFileSync(billede, pngOf(`<svg xmlns="http://www.w3.org/2000/svg" width="${b}" height="${y + raekke + 10}"><rect width="100%" height="100%" fill="#B4B8C0"/>${krop}</svg>`));
  console.log("skrev " + billede + " med " + n);
} else {
  let antal = 0, dyrest = {}, linjer = [];
  for (let i = 0; i < alle.length; i += Number(spring)) for (const ramme of Object.keys(RAMMER)) {
    const t = tegn(alle[i], ramme), l = [...t.fejl, ...(t.afvist ? ["AFVIST " + t.afvist] : []), ...(process.env.HURTIG ? [] : guidelineLines([measureScene(t.scene, saet)]))];
    antal++; dyrest[ramme] = Math.max(dyrest[ramme] ?? 0, t.procent);
    if (l.length) linjer.push(alle[i] + " " + ramme + ": " + l.join(" | ").replace(/\s+/g, " "));
    drawings.delete?.(t.hash);
  }
  console.log(linjer.join("\n")); console.log(antal + " billeder, " + linjer.length + " med noget at rette. Dyrest i procent: " + JSON.stringify(dyrest));
}
