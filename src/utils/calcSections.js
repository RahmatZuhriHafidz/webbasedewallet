// src/utils/calcSections.js
// ─────────────────────────────────────────────────────────────────────────────
// Helper: membangun `sections[]` untuk CalcModal berdasarkan data TOPSIS.
// Dipakai di halaman /statistik (BaselineStats) dan /result (Result).
// ─────────────────────────────────────────────────────────────────────────────
import { CRITERIA } from '../constants/criteria'
import { WALLETS }  from '../constants/wallets'

// Tampilkan angka penuh tanpa pembulatan desimal
const fFull = (n) => String(Number(n))

// ── 1. Matriks X ─────────────────────────────────────────────────────────────
export function xSection(wId, cId, xij, extra = {}) {
  const cInfo  = CRITERIA.find((x) => x.id === cId)
  const wLabel = WALLETS[wId]?.label || wId
  const { totalScore, validResp, isUserAdded } = extra

  const rows = [
    { label: 'E-Wallet',  value: wLabel },
    { label: 'Kriteria',  value: `${cId} — ${cInfo?.label || ''}` },
  ]

  if (totalScore !== undefined && validResp !== undefined) {
    rows.push(
      '──────────────────────────────',
      'Rumus: X = Σ Skor ÷ n',
      '──────────────────────────────',
      { label: 'Σ Skor (total)', value: fFull(totalScore) },
      { label: 'n (responden)',  value: String(validResp) },
      isUserAdded
        ? '⚠ Skor Anda sudah digabungkan ke data baseline (+1 responden).'
        : '📊 Nilai murni dari data baseline.',
      '──────────────────────────────',
      { label: `X  =  ${fFull(totalScore)}  ÷  ${validResp}`, value: fFull(xij), isFinal: true },
    )
  } else {
    rows.push(
      'Rumus: X = Σ Skor ÷ n',
      { label: 'X[i][j]', value: fFull(xij), isFinal: true },
    )
  }

  const avg = xij
  rows.push(
    '──────────────────────────────',
    avg >= 4 ? '✅ Rata-rata ≥ 4 → dinilai "Baik".'
    : avg >= 3 ? '🟡 Rata-rata ≥ 3 → dinilai "Cukup".'
    : '🔴 Rata-rata < 3 → dinilai "Kurang".',
  )

  return [{ heading: 'Matriks Keputusan X[i][j]', rows }]
}

// ── 2. Matriks R (Normalisasi) ────────────────────────────────────────────────
export function normSection(wId, cId, xij, rij, X, wallets) {
  const cInfo  = CRITERIA.find((x) => x.id === cId)
  const wLabel = WALLETS[wId]?.label || wId

  const allX  = wallets.map((w) => ({ w, val: X[w][cId] }))
  const sumSq = allX.reduce((s, o) => s + o.val * o.val, 0)
  const den   = Math.sqrt(sumSq)

  return [
    {
      heading: 'Normalisasi Euclidean R[i][j]',
      rows: [
        { label: 'E-Wallet', value: wLabel },
        { label: 'Kriteria', value: `${cId} — ${cInfo?.label || ''}` },
        '──────────────────────────────',
        'Rumus: R[i][j] = X[i][j] ÷ √(Σ X[k][j]²)',
      ],
    },
    {
      heading: 'Langkah 1 — Hitung X[k][j]² tiap alternatif',
      rows: allX.map((o) => {
        const sq = o.val * o.val
        return {
          label: `${WALLETS[o.w]?.label || o.w}`,
          value: `${fFull(o.val)}² = ${fFull(sq)}`,
          highlight: o.w === wId ? 'orange' : undefined,
        }
      }),
    },
    {
      heading: 'Langkah 2 — Jumlahkan & akar kuadrat (denominator)',
      rows: [
        ...allX.map((o, i) => ({
          label: i === 0 ? 'Σ X[k][j]²' : `  +`,
          value: fFull(o.val * o.val),
        })),
        { label: 'Total Σ X[k][j]²', value: fFull(sumSq), highlight: 'orange' },
        { label: `√${fFull(sumSq)}`, value: fFull(den) },
      ],
    },
    {
      heading: 'Langkah 3 — Hasil Normalisasi',
      rows: [
        { label: 'Pembilang  →  X[i][j]', value: fFull(xij), highlight: 'orange' },
        { label: 'Penyebut   →  √Σ',     value: fFull(den), highlight: 'orange' },
        '\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500',
        { label: `R[${wLabel}][${cId}]  =  ${fFull(xij)}  ÷  ${fFull(den)}`, value: fFull(rij), isFinal: true },
      ],
    },
  ]
}

// ── 3. Matriks V (Berbobot) ───────────────────────────────────────────────────
export function weightSection(wId, cId, xij, rij, vij, weight) {
  const cInfo  = CRITERIA.find((x) => x.id === cId)
  const wLabel = WALLETS[wId]?.label || wId
  const nCrit  = Math.round(1 / weight)

  return [
    {
      heading: 'Matriks Berbobot V[i][j]',
      rows: [
        { label: 'E-Wallet', value: wLabel },
        { label: 'Kriteria', value: `${cId} — ${cInfo?.label || ''}` },
        '──────────────────────────────',
        'Rumus: V[i][j] = w × R[i][j]',
      ],
    },
    {
      heading: 'Bobot AHP (Equal Weight)',
      rows: [
        `Semua ${nCrit} kriteria diasumsikan sama penting (Equal Weight AHP).`,
        { label: `w  =  1 ÷ ${nCrit}`, value: fFull(weight) },
      ],
    },
    {
      heading: 'Substitusi & Hasil',
      rows: [
        { label: 'R[i][j]', value: fFull(rij) },
        { label: 'w',       value: fFull(weight) },
        '──────────────────────────────',
        { label: `V[${wLabel}][${cId}]  =  ${fFull(weight)}  ×  ${fFull(rij)}`, value: fFull(vij), isFinal: true },
      ],
    },
  ]
}

// ── 4. Solusi Ideal A+ / A- ───────────────────────────────────────────────────
export function idealSection(cId, isPlus, V, wallets) {
  const cInfo  = CRITERIA.find((x) => x.id === cId)
  const values = wallets.map((w) => ({ w, v: V[w][cId] }))
  const target = isPlus
    ? Math.max(...values.map((o) => o.v))
    : Math.min(...values.map((o) => o.v))
  const winner = values.find((o) => Math.abs(o.v - target) < 1e-9)

  return [
    {
      heading: `Solusi Ideal ${isPlus ? 'Positif A⁺' : 'Negatif A⁻'}`,
      rows: [
        { label: 'Kriteria', value: `${cId} — ${cInfo?.label || ''}` },
        '──────────────────────────────',
        isPlus
          ? 'Rumus: A⁺[j] = nilai TERBESAR V dari semua alternatif'
          : 'Rumus: A⁻[j] = nilai TERKECIL V dari semua alternatif',
      ],
    },
    {
      heading: 'V[k][j] semua alternatif',
      rows: values.map((o) => ({
        label: `${WALLETS[o.w]?.label || o.w}`,
        value: fFull(o.v),
        highlight: Math.abs(o.v - target) < 1e-9 ? (isPlus ? 'green' : 'red') : undefined,
      })),
    },
    {
      heading: 'Hasil',
      rows: [
        winner
          ? `${isPlus ? 'Max' : 'Min'} berasal dari: ${WALLETS[winner.w]?.label || winner.w}`
          : '',
        {
          label: isPlus ? 'A⁺[j] = max' : 'A⁻[j] = min',
          value: fFull(target),
          isFinal: true,
          highlight: isPlus ? 'green' : 'red',
        },
      ].filter(Boolean),
    },
  ]
}

// ── 5. Jarak D+ / D- ─────────────────────────────────────────────────────────
export function distSection(wId, isPlus, V, ideal, criteria, dist) {
  const wLabel   = WALLETS[wId]?.label || wId
  const sign     = isPlus ? '⁺' : '⁻'
  const contribs = criteria.map((c) => {
    const v    = V[wId][c]
    const a    = ideal[c]
    const diff = v - a
    const sq   = diff * diff
    return { c, v, a, diff, sq }
  })
  const sumSq = contribs.reduce((s, o) => s + o.sq, 0)

  return [
    {
      heading: `Jarak Euclidean D${sign} — ${wLabel}`,
      rows: [
        'Rumus: D = √[ Σ (V[i][j] − A' + sign + '[j])² ]',
        '──────────────────────────────',
        isPlus
          ? 'Jarak ke solusi terbaik. Semakin kecil → lebih baik.'
          : 'Jarak ke solusi terburuk. Semakin besar → lebih baik.',
      ],
    },
    {
      heading: `Langkah 1 — Hitung (V − A${sign})² per kriteria`,
      rows: contribs.flatMap((o) => [
        { label: `[${o.c}]  V`, value: fFull(o.v) },
        { label: `[${o.c}]  A${sign}`, value: fFull(o.a) },
        { label: `[${o.c}]  V − A${sign}  =  ${fFull(o.v)} − ${fFull(o.a)}`, value: fFull(o.diff) },
        { label: `[${o.c}]  (${fFull(o.diff)})²`, value: fFull(o.sq), highlight: 'orange' },
        '──────────────────────────────',
      ]),
    },
    {
      heading: 'Langkah 2 — Jumlahkan semua (V − A)²',
      rows: [
        ...contribs.map((o, i) => ({
          label: i === 0 ? 'Σ (selisih)²' : '  +',
          value: fFull(o.sq),
        })),
        { label: 'Total Σ (selisih)²', value: fFull(sumSq), highlight: 'orange' },
      ],
    },
    {
      heading: 'Langkah 3 — Akar kuadrat Σ',
      rows: [
        { label: `√${fFull(sumSq)}  =  D${sign}`, value: fFull(dist), isFinal: true },
      ],
    },
  ]
}

// ── 6. Nilai Preferensi Ci ────────────────────────────────────────────────────
export function ciSection(wId, dPlus, dMinus, ci, rank) {
  const wLabel = WALLETS[wId]?.label || wId
  const sum    = dPlus + dMinus

  return [
    {
      heading: `Nilai Preferensi Ci — ${wLabel}`,
      rows: [
        'Rumus: Ci = D⁻ ÷ (D⁺ + D⁻)',
        'Ci berkisar 0–1. Semakin mendekati 1, alternatif semakin baik.',
      ],
    },
    {
      heading: 'Langkah 1 — Nilai D⁺ dan D⁻',
      rows: [
        { label: 'D⁺', value: fFull(dPlus) },
        { label: 'D⁻', value: fFull(dMinus) },
      ],
    },
    {
      heading: 'Langkah 2 — Hitung D⁺ + D⁻',
      rows: [
        { label: `D⁺ + D⁻  =  ${fFull(dPlus)}  +  ${fFull(dMinus)}`, value: fFull(sum) },
      ],
    },
    {
      heading: 'Langkah 3 — Hitung Ci',
      rows: [
        { label: 'Pembilang  →  D⁻',      value: fFull(dMinus), highlight: 'orange' },
        { label: 'Penyebut   →  D⁺ + D⁻', value: fFull(sum),    highlight: 'orange' },
        '──────────────────────────────',
        { label: `Ci  =  ${fFull(dMinus)}  ÷  ${fFull(sum)}`, value: fFull(ci), isFinal: true },
      ],
    },
    {
      heading: 'Interpretasi',
      rows: [
        { label: 'Peringkat', value: `#${rank}` },
        { label: 'Nilai Ci',  value: fFull(ci) },
        ci >= 0.55 ? `✅ Ci ≥ 0.55 → ${wLabel} termasuk alternatif unggul.`
        : ci >= 0.45 ? `🟡 Ci sedang → ${wLabel} cukup kompetitif.`
        : `🔴 Ci < 0.45 → ${wLabel} relatif kurang dari alternatif lain.`,
      ],
    },
  ]
}
