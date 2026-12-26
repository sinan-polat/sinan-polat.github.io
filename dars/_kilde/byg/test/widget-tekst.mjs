// Efterprøver at hvert ord står helt og i rigtig rækkefølge i widgetten, og finder de mindste bogstaver.
import fs from "node:fs";
const K = "/root/.claude/skills/synced/11a1b459-43ba-4244-b032-fa08db028ed2_145d2a2f-083a-4b73-89fa-67056986ef81/iphone-widget-builder/checker/", hent = n => import(K + n);
const { CanvasHost } = await hent("canvas-host.mjs"), { withParts } = await hent("painted-parts.mjs"), { skillFile } = await hent("root.mjs"), { Runtime } = await hent("runtime.mjs"), { REFERENCE } = await hent("sizes.mjs");
const mappe = process.argv[2], W = "/home/claude/sinan-polat.github.io/dars/w/";
const glyf = fs.readFileSync("/home/claude/dars-src/glyffer.js", "utf8"), laes = fs.readFileSync(mappe + "/laes.txt", "utf8"), art = fs.readFileSync(mappe + "/art.js", "utf8");
const kode = `var small, medium, tall;
${skillFile("checker/painted-art.js").replace("// ART", () => art)}
${glyf}
${laes}
widget = { layout: 2, initialState: {}, render(ctx) {
  const d = saet(JSON.parse(ctx.state.raa)), log = [];
  const l = Canvas((c, w, h) => { const a = c.lettering, b = c.fillText; c.lettering = (...q) => { log.push(["A", ...q]); a?.apply(c, q); }; c.fillText = (...q) => { log.push(["D", ...q, c.font, c.measureText(q[0]).width]); b.apply(c, q); }; picture(c, w, h, d); });
  return ZStack({ align: "topLeading", fullBleed: true, containerBackground: GROUND, log: JSON.stringify(log) }, l);
} };`;
const motor = new Runtime(withParts(kode), { CanvasHost, hosts: new Set, location: false });
const R = { small: "small", medium: "medium", large: "large", tall: "extraLarge" }, alle = Object.values(JSON.parse(fs.readFileSync(W + "liste.json", "utf8"))).flat();
const mindst = {}, fejl = [], klip = [], maks = {};
for (const id of alle) for (const ramme in R) {
  const [width, height] = REFERENCE[R[ramme]], raa = fs.readFileSync(W + id + ".json", "utf8"), d = JSON.parse(raa);
  const [{ tree }] = motor.timeline(JSON.stringify({ raa }), { family: R[ramme], width, height, now: Date.now(), isPreview: false, locale: "da-DK", timeZone: "Europe/Copenhagen", units: {}, process: "app", largeText: false }, true);
  const log = JSON.parse(tree.props.log), A = log.filter(q => q[0] === "A"), D = log.filter(q => q[0] === "D"), dansk = D.map(q => q[1]).join(" "), uden = s => s.replace(/ – /g, " ").replace(/^– | –$/g, "");
  if (!dansk.includes(d.d)) fejl.push(id + " " + ramme + " betydning: " + dansk + " <> " + d.d);
  if ((ramme === "large" || ramme === "tall") && (!dansk.includes(d.y) || !dansk.includes(d.r))) fejl.push(id + " " + ramme + " oversættelse/kilde: " + dansk);
  // ordet er de første linjer med samme højde
  const h0 = A[0][5]; let n = 0; while (n < A.length && A[n][5] === h0) n++;
  const ord = A.slice(0, n).map(q => q[1]).join(" "), saet = A.slice(n).map(q => q[1]).join(" ");
  if (uden(ord) !== uden(d.a)) fejl.push(id + " " + ramme + " ord: " + ord + " <> " + d.a);
  if (ramme !== "small") { if (ramme === "medium" ? !d.x.includes(saet) : saet !== d.x) fejl.push(id + " " + ramme + " sætning: " + saet + " <> " + d.x); if (ramme === "medium" && saet !== d.x) klip.push(id); }
  const st = h0 / 0.62, ds = D.map(q => parseFloat(q.at(-2).match(/([\d.]+)px/)[1]));
  (mindst[ramme] ??= []).push([+st.toFixed(1), id, n]); (maks[ramme] ??= []).push([D.filter(q => q[1] !== "Dagens ord").length, Math.min(...ds), id]);
  // bredden af hver dansk linje mod dens loft
  for (const q of D) if (q.at(-1) > q[4] + 0.5) fejl.push(id + " " + ramme + " klemt: " + q[1] + " " + q.at(-1).toFixed(0) + " > " + q[4]);
}
console.log(fejl.length + " fejl"); console.log(fejl.slice(0, 40).join("\n"));
for (const r in mindst) { mindst[r].sort((a, b) => a[0] - b[0]); console.log(r, "mindste ord:", mindst[r].slice(0, 6).map(q => q.join("/")).join("  "), " midt:", mindst[r][mindst[r].length >> 1][0]); maks[r].sort((a, b) => b[0] - a[0]); console.log("   flest danske linjer:", maks[r].slice(0, 5).map(q => q.join("/")).join("  ")); }
console.log("klippet sætning i medium:", klip.length);
