// src/lib/aggregateResponses.js
import { WALLET_IDS } from '../constants/wallets'
import { CRITERIA_IDS } from '../constants/criteria'
import { BASELINE } from '../constants/baseline'

/**
 * Konversi array response Supabase ke format BASELINE.
 * Output: { walletId: { criteriaId: { total, resp } } }
 * 
 * Setiap response menyimpan scores dalam format:
 * { walletId: { criteriaId: avgScore } }
 * 
 * Untuk agregasi: total += avgScore, resp++ (per wallet yang diisi user tsb)
 */
export function aggregateWebsiteResponses(responses) {
  // Inisialisasi struktur kosong
  const agg = {}
  WALLET_IDS.forEach((w) => {
    agg[w] = {}
    CRITERIA_IDS.forEach((c) => {
      agg[w][c] = { total: 0, resp: 0 }
    })
  })

  responses.forEach((response) => {
    const { selected_wallets, scores } = response
    if (!selected_wallets || !scores) return

    selected_wallets.forEach((walletId) => {
      if (!agg[walletId]) return
      CRITERIA_IDS.forEach((c) => {
        const criteriaScores = scores[walletId]?.[c]
        if (!criteriaScores) return

        // scores[walletId][c] bisa berupa object { q1: val, q2: val, ... } atau angka langsung
        let avgScore
        if (typeof criteriaScores === 'object' && criteriaScores !== null) {
          const vals = Object.values(criteriaScores).filter((v) => typeof v === 'number' && v > 0)
          avgScore = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0
        } else {
          avgScore = Number(criteriaScores) || 0
        }

        if (avgScore > 0) {
          agg[walletId][c].total += avgScore
          agg[walletId][c].resp += 1
        }
      })
    })
  })

  return agg
}

/**
 * Gabungkan agregat website dengan BASELINE hardcoded.
 * Output: { walletId: { criteriaId: { total, resp } } }
 */
export function combineWithBaseline(websiteAgg) {
  const combined = {}
  WALLET_IDS.forEach((w) => {
    combined[w] = {}
    CRITERIA_IDS.forEach((c) => {
      const base = BASELINE[w]?.[c] || { total: 0, resp: 0 }
      const web = websiteAgg[w]?.[c] || { total: 0, resp: 0 }
      combined[w][c] = {
        total: base.total + web.total,
        resp: base.resp + web.resp,
      }
    })
  })
  return combined
}

/**
 * Hitung total jumlah responden unik dari website responses (berdasarkan semua wallet).
 * Ini hanya untuk display badge di UI.
 */
export function countWebsiteRespondents(responses) {
  return responses.length
}
