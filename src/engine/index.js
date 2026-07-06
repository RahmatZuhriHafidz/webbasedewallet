// src/engine/index.js
import { runTOPSIS } from './topsis'

/**
 * Entry point kalkulasi.
 * Dipanggil saat user klik "Hitung Rekomendasi".
 *
 * @param {Object} scores        - { walletId: { E1:n, ... } }
 * @param {string[]} selectedWallets  - min 2 wallet
 * @returns {Object} hasil TOPSIS lengkap
 */
export function runCalculation(scores, selectedWallets) {
  if (!selectedWallets || selectedWallets.length < 1) {
    throw new Error('Minimal 1 e-wallet harus dipilih')
  }

  // Validasi: semua kriteria harus terisi (> 0)
  const unfilledWallet = selectedWallets.find((w) =>
    Object.values(scores[w] || {}).some((v) => v === 0)
  )
  if (unfilledWallet) {
    throw new Error(`Semua kriteria untuk ${unfilledWallet} harus diisi`)
  }

  return runTOPSIS(scores, selectedWallets)
}

export { runTOPSIS }
