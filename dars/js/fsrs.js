// FSRS-6: hvornår skal et kort komme igen? Samme formler som ts-fsrs, uden tilfældig spredning.
const w = [0.212, 1.2931, 2.3065, 8.2956, 6.4133, 0.8334, 3.0194, 0.001, 1.8722, 0.1666, 0.796, 1.4835, 0.0614, 0.2629, 1.6483, 0.6014, 1.8729, 0.5425, 0.0912, 0.0658, 0.1542]
const F = -w[20], K = Math.pow(0.9, 1 / F) - 1
const kl = (x, a, b) => Math.min(b, Math.max(a, x))
const r8 = (x) => +x.toFixed(8)
export const husk = (dage, S) => Math.pow(1 + K * Math.max(0, dage) / S, F)
export const interval = (S, r = 0.9) => kl(Math.round(S / K * (Math.pow(r, 1 / F) - 1)), 1, 730)
const D0 = (g) => w[4] - Math.exp((g - 1) * w[5]) + 1
/** k = {S, D, sidst (dage som tal)} eller null; g = 1 igen, 2 svært, 3 godt, 4 let; dage = dage siden sidst */
export function naeste(k, g, dage) {
  if (!k || !k.S) return { S: Math.max(w[g - 1], 0.1), D: kl(r8(D0(g)), 1, 10) }
  const { S, D } = k
  const d1 = D + (10 - D) * (-w[6] * (g - 3)) / 9
  const nD = kl(r8(w[7] * D0(4) + (1 - w[7]) * d1), 1, 10)
  let nS
  if (dage < 1) {
    let f = Math.pow(S, -w[19]) * Math.exp(w[17] * (g - 3 + w[18])); if (g >= 3) f = Math.max(f, 1)
    nS = S * f
  } else {
    const R = husk(dage, S)
    if (g === 1) nS = Math.min(w[11] * Math.pow(D, -w[12]) * (Math.pow(S + 1, w[13]) - 1) * Math.exp((1 - R) * w[14]), S / Math.exp(w[17] * w[18]))
    else nS = S * (1 + Math.exp(w[8]) * (11 - D) * Math.pow(S, -w[9]) * (Math.exp((1 - R) * w[10]) - 1) * (g === 2 ? w[15] : 1) * (g === 4 ? w[16] : 1))
  }
  return { S: kl(r8(nS), 0.001, 36500), D: nD }
}
