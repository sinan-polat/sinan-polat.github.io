// Finder START, så ordene 27.-30. december 2026 er de samme som før, og efterprøver at intet ord kommer igen for tidligt.
import fs from "node:fs";
const R = "/home/claude/sinan-polat.github.io/dars/", kort = JSON.parse(fs.readFileSync(R + "data/ord.json", "utf8")).kort, liste = JSON.parse(fs.readFileSync(R + "w/liste.json", "utf8"));
const UGE = ["ord", "fiqh", "snak", "bro", "ord", "fiqh", "ord"], sfd = (a, b) => b ? sfd(b, a % b) : a;
const fro = n => { let x = (n * 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return (x >>> 0) / 4294967296; };
const gammel = n => { const omr = UGE[((n % 7) + 7) % 7], l = Object.keys(kort).filter(i => kort[i].o === omr && kort[i].a.length <= 26 && !/ج|↔|·/.test(kort[i].a.replace(/[^ ج↔·]/g, "").replace(/\S*ج\S+|\S+ج\S*/g, ""))); return l[Math.floor(fro(n) * l.length)] || Object.keys(kort)[0]; };
const nr = (n, o) => { const r = n % 7; return (n - r) / 7 * UGE.filter(x => x === o).length + UGE.slice(0, r).filter(x => x === o).length; };
const skridt = m => { let s = Math.round(m * .618); while (sfd(s, m) > 1) s++; return s; };
const START = {};
for (let n = 20814; n < 20821; n++) { const o = UGE[n % 7], id = gammel(n), l = liste[o], m = l.length, i = l.indexOf(id), k = nr(n, o); console.log(n, new Date(n * 864e5).toISOString().slice(0, 10), o, id, kort[id].a, i, "k", k); if (i < 0) console.log("   IKKE I LISTEN"); START[o] ??= ((i - k * skridt(m)) % m + m) % m; }
console.log("START", JSON.stringify(START));
const ny = n => { const o = UGE[n % 7], l = liste[o], m = l.length; return l[(nr(n, o) * skridt(m) + START[o]) % m]; };
for (let n = 20814; n < 20818; n++) console.log(n, ny(n), ny(n) === gammel(n));
// gentagelser
const sidst = {}; let kortest = 1e9; for (let n = 20814; n < 20814 + 365 * 4; n++) { const i = ny(n); if (sidst[i]) kortest = Math.min(kortest, n - sidst[i]); sidst[i] = n; } console.log("korteste tid mellem samme ord i dage:", kortest, "forskellige ord:", Object.keys(sidst).length);
const g = {}; let gk = 1e9; for (let n = 20814; n < 20814 + 365; n++) { const i = gammel(n); if (g[i]) gk = Math.min(gk, n - g[i]); g[i] = n; } console.log("før: korteste", gk, "forskellige på et år", Object.keys(g).length);
console.log([...Array(21)].map((_, i) => kort[ny(20814 + i)].a + " = " + kort[ny(20814 + i)].d).join("\n"));
