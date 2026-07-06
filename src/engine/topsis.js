import { CRITERIA_IDS, AHP_WEIGHT } from '../constants/criteria'
import { BASELINE } from '../constants/baseline'

// Helper: bulatkan ke n desimal (menyamakan perilaku Excel, default 9 desimal)
const round = (val, n = 9) => {
  const factor = 10 ** n
  return Math.round(val * factor) / factor
}

/**
 * Menjalankan seluruh perhitungan TOPSIS
 * @param {Object} scores  - { walletId: { E1: {q1:n,...}, E2:... } }
 * @param {string[]} selectedWallets - wallet yg diisi user
 * @returns {Object} hasil lengkap
 */
export function runTOPSIS(scores, selectedWallets, baselineOverride = null) {
  const criteria = CRITERIA_IDS
  const baselineData = baselineOverride ?? BASELINE
  const wallets = Object.keys(baselineData) // SELALU hitung untuk semua wallet

  // ─── Langkah 1: Matriks Keputusan (X) ───────────────────────────────────
  // X[i][j] = rata-rata baseline, atau agregat jika wallet dipilih user
  const X = {}
  wallets.forEach((w) => {
    X[w] = {}
    criteria.forEach((c) => {
      const base = baselineData[w][c]
      let totalScore = base.total
      let validResp   = base.resp

      if (selectedWallets.includes(w)) {
        const sObj   = scores[w]?.[c] || {}
        const vals   = Object.values(sObj)
        const userAvg = vals.length > 0
          ? vals.reduce((a, b) => a + b, 0) / vals.length
          : 0
        totalScore += userAvg
        validResp  += 1
      }

      // Bulatkan sama seperti Excel menyimpan nilai sel (9 desimal)
      // Guard: jika tidak ada responden sama sekali, X = 0
      X[w][c] = validResp > 0 ? round(totalScore / validResp) : 0
    })
  })

  // ─── Langkah 2: Normalisasi (Matriks R) ──────────────────────────────────
  // R[i][j] = X[i][j] / √(Σ X[k][j]²)
  const denominators = {}
  criteria.forEach((c) => {
    const sumSq = wallets.reduce((sum, w) => sum + X[w][c] ** 2, 0)
    denominators[c] = round(Math.sqrt(sumSq))
  })

  const R = {}
  wallets.forEach((w) => {
    R[w] = {}
    criteria.forEach((c) => {
      R[w][c] = denominators[c] !== 0
        ? round(X[w][c] / denominators[c])
        : 0
    })
  })

  // ─── Langkah 3: Matriks Berbobot (V) ─────────────────────────────────────
  // V[i][j] = R[i][j] × w  (w = 1/9)
  const V = {}
  wallets.forEach((w) => {
    V[w] = {}
    criteria.forEach((c) => {
      V[w][c] = round(R[w][c] * AHP_WEIGHT)
    })
  })

  // ─── Langkah 4: Solusi Ideal Positif (A+) & Negatif (A-) ─────────────────
  // Semua kriteria benefit → A+ = max, A- = min
  const Aplus  = {}
  const Aminus = {}
  criteria.forEach((c) => {
    const vals   = wallets.map((w) => V[w][c])
    Aplus[c]  = round(Math.max(...vals))
    Aminus[c] = round(Math.min(...vals))
  })

  // ─── Langkah 5: Jarak Euclidean ──────────────────────────────────────────
  // D+[i] = √[ Σ (V[i][j] − A+[j])² ]
  // D-[i] = √[ Σ (V[i][j] − A-[j])² ]
  const distances = {}
  wallets.forEach((w) => {
    const sqSumPlus  = criteria.reduce((s, c) => s + (V[w][c] - Aplus[c])  ** 2, 0)
    const sqSumMinus = criteria.reduce((s, c) => s + (V[w][c] - Aminus[c]) ** 2, 0)

    const dPlus  = round(Math.sqrt(sqSumPlus))
    const dMinus = round(Math.sqrt(sqSumMinus))

    // ─── Langkah 6: Nilai Preferensi (Ci) ──────────────────────────────────
    const ci = (dPlus + dMinus) !== 0 ? round(dMinus / (dPlus + dMinus)) : 0

    distances[w] = { dPlus, dMinus, ci }
  })

  // ─── Langkah 7: Ranking ───────────────────────────────────────────────────
  const ranking = [...wallets]
    .sort((a, b) => distances[b].ci - distances[a].ci)
    .map((w, idx) => ({ wallet: w, rank: idx + 1, ...distances[w] }))

  ranking.forEach(({ wallet, rank }) => {
    distances[wallet].rank = rank
  })

  return {
    decisionMatrix:   X,
    normalizedMatrix: R,
    weightedMatrix:   V,
    idealSolutions: { A_plus: Aplus, A_minus: Aminus },
    distances,
    ranking,
    weight:   AHP_WEIGHT,
    criteria,
    wallets,
  }
}
