// AFKODER
// GLYFFER
// Dagens ord fra Dars Yawmi. Appen regner på samme måde (js/app.js), så de to altid viser det samme ord.
const APP = "https://portfolio.sinanp.dk/dars/", ALLE = "Alle områder";
const VALG = { "Ordforråd": "ord", "Fiqh-sprog": "fiqh", "Hverdagssnak": "snak", "Bindeord og vendinger": "bro" };
const UGE = ["ord", "fiqh", "snak", "bro", "ord", "fiqh", "ord"], START = { ord: 51, fiqh: 40, snak: 49, bro: 24 }, sfd = (a, b) => b ? sfd(b, a % b) : a;
const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));
// hvert ord i et område kommer én gang, før noget kommer igen
const ordTil = (liste, dag, omraade) => {
  const r = dag % 7, o = omraade ?? UGE[r], l = liste[o], m = l.length, tal = u => u.filter(x => x === o).length;
  let trin = Math.round(m * 0.618); while (sfd(trin, m) > 1) trin++;
  return l[((omraade ? dag : (dag - r) / 7 * tal(UGE) + tal(UGE.slice(0, r))) * trin + START[o]) % m];
};
// ordene ligger klar til fem dage. Er telefonen uden net i længere tid, begynder de forfra
const idag = ctx => { const { ord, fra } = ctx.state; return ord?.length ? ord[Math.max(0, dayOf(ctx.now, ctx.timeZone) - fra) % ord.length] : null; };
const foerste = k => k.a.split(" – ")[0], bogstaver = s => s.replace(/[\u064b-\u0652\u0670]/g, "").length;

widget = {
  layout: 2,
  largeText: true,
  settings: { category: { title: "Kategori", type: "list", choices: [ALLE, ...Object.keys(VALG)], default: ALLE, reload: true } },
  perSettings: ["ord", "fra"],
  initialState: { ord: [], fra: 0 },
  refreshMinutes: 720,
  async load(ctx) {
    const hent = async navn => {
      const r = await fetch(APP + "w/" + navn + ".json");
      if (!r.ok) throw new Error("HTTP " + r.status + " for ordene: " + (await r.text()).slice(0, 200));
      return r.json();
    };
    const fra = dayOf(ctx.now, ctx.timeZone), omraade = VALG[settingsOf(ctx).category], liste = await hent("liste");
    const ord = await Promise.all([0, 1, 2, 3, 4].map(i => hent(ordTil(liste, fra + i, omraade))));
    if (!ord.every(k => typeof k?.a === "string" && typeof k.d === "string" && Array.isArray(k.w) && Array.isArray(k.s))) throw new Error("ordene har en uventet form");
    ctx.state.ord = ord; ctx.state.fra = fra;
  },
  timeline: ctx => midnights(ctx.now, 4),
  render(ctx) {
    const k = idag(ctx), sagt = k ? "Dagens ord: " + k.a + ". " + k.d + ". " + k.x + " " + k.y + " " + k.r : "Dagens ord: —";
    return ZStack({ align: "topLeading", fullBleed: true, containerBackground: GROUND },
      Canvas({ key: JSON.stringify([k?.i ?? "", ctx.largeText]), label: sagt }, (c, w, h) => picture(c, w, h, { ...(k ? saet(k) : { o: "ord", d: "—" }), largeText: ctx.largeText })),
      places(ctx, {}).map(({ offset, width, height }) => Link(APP + (k ? "#o=" + k.i : ""), { label: "Åbn ordet i Dars Yawmi", offset }, Rectangle({ fill: "clear", width, height }))));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => {
      const k = idag(ctx), kort = k && bogstaver(foerste(k)) <= 6 ? foerste(k) : null;
      return VStack({ spacing: 1, label: k ? "Dagens ord: " + k.a : "Dagens ord" }, Icon("book-open", { font: kort ? 14 : 24, weight: "semibold" }), kort ? Text(kort, { font: 17, weight: "semibold", lineLimit: 1, minScale: 0.6 }) : null);
    },
    rectangular: ctx => {
      const k = idag(ctx);
      return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
        Text(k ? k.a : "Dagens ord", { font: 17, weight: "semibold", lineLimit: 1, minScale: 0.6 }),
        Text(k ? k.d : "—", { font: 15, lineLimit: 2 }));
    },
    inline: ctx => { const k = idag(ctx); return Text(k ? [foerste(k) + ": " + k.d, "Dagens ord: " + foerste(k), foerste(k)].find(s => s.length <= 24) ?? "Dagens ord" : "Dagens ord: —"); },
  },
};
