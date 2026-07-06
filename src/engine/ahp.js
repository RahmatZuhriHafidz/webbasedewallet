// src/engine/ahp.js
import { AHP_WEIGHT, CRITERIA_IDS } from '../constants/criteria'

/**
 * Mengembalikan bobot AHP untuk semua kriteria.
 * Bobot equal (1/9) sudah ditetapkan dari penelitian 85 responden.
 * CR = 0 secara otomatis dengan metode equal weight.
 */
export function getWeights() {
  return CRITERIA_IDS.reduce((acc, id) => {
    acc[id] = AHP_WEIGHT
    return acc
  }, {})
}

/**
 * Info AHP untuk ditampilkan di modal transparansi
 */
export const AHP_INFO = {
  method: 'Equal Weight',
  n: 9, // jumlah kriteria
  weight: AHP_WEIGHT,
  cr: 0, // Consistency Ratio = 0 karena equal weight
  isConsistent: true,
  respondents: 85,
  description:
    'Bobot AHP menggunakan metode equal weight karena semua kriteria ' +
    'dianggap memiliki kepentingan yang sama berdasarkan hasil survei ' +
    'terhadap 85 responden pengguna e-wallet.',
}
