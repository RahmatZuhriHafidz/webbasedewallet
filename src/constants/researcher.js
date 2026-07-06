// src/constants/researcher.js
export const RESEARCHER = {
  name: 'Rahmat Zuhri Hafidz',
  institution: 'Universitas Islam Negeri Sultan Syarif Kasim Riau',
  program: 'Program Studi Teknik Informatika',
  year: '2025/2026',
  supervisors: [
    'Pembimbing I: Suwanto Sanjaya, S.T., M.Kom.',
    'Pembimbing II: Yelfi Vitriani, S.Kom., M.M.S.I.',
  ],
  email: '', // opsional
  respondents: 85,
  thesisTitle:
    'Sistem Pendukung Keputusan Pemilihan E-Wallet Menggunakan Metode AHP dan TOPSIS',
}

// Referensi hasil penelitian dari 85 responden
export const RESEARCH_RESULTS = [
  { wallet: 'dana', dPlus: 0.000337046, dMinus: 0.00092296, ci: 0.732504, rank: 1 },
  { wallet: 'gopay', dPlus: 0.003129222, dMinus: 0.003131851, ci: 0.50021, rank: 2 },
  { wallet: 'shopeepay', dPlus: 0.002420791, dMinus: 0.002312039, ci: 0.488511, rank: 3 },
  { wallet: 'ovo', dPlus: 0.004262456, dMinus: 0.003721058, ci: 0.466093, rank: 4 },
]
