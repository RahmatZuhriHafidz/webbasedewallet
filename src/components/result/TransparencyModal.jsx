// src/components/result/TransparencyModal.jsx
import Modal from '../ui/Modal'
import ClickNum from '../ui/ClickNum'
import { CRITERIA } from '../../constants/criteria'
import { WALLETS }  from '../../constants/wallets'
import { BASELINE } from '../../constants/baseline'
import {
  normSection, weightSection,
  idealSection, distSection, ciSection,
} from '../../utils/calcSections'

// ── xSection khusus Result — menunjukkan blending baseline + user ──────────────
function buildXSection(wId, cId, xij, selectedWallets, scores) {
  const cInfo    = CRITERIA.find((x) => x.id === cId)
  const wLabel   = WALLETS[wId]?.label || wId
  const base     = BASELINE[wId]?.[cId]
  const isUser   = selectedWallets?.includes(wId)

  const f6 = (n) => String(Number(n))
  const fFull = f6

  if (!base) {
    return [{ heading: `X[${wLabel}][${cId}]`, rows: [{ label: 'Nilai', value: f6(xij), isFinal: true }] }]
  }

  const sObj    = scores?.[wId]?.[cId] || {}
  const vals    = Object.values(sObj)
  const userAvg = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : null

  if (isUser && userAvg !== null) {
    // Wallet dipilih user — formula: (baseline.total + userAvg) / (baseline.resp + 1)
    const totalScore = base.total + userAvg
    const validResp  = base.resp + 1

    return [
      {
        heading: `Matriks Keputusan X[${wLabel}][${cId}]`,
        rows: [
          { label: 'E-Wallet',  value: `${wLabel} ✅ (Anda pilih)`, highlight: 'green' },
          { label: 'Kriteria',  value: `${cId} — ${cInfo?.label || ''}` },
          'Rumus: X = (Σ Skor Baseline + Rata-rata Jawaban Anda) ÷ (n Baseline + 1)',
        ],
      },
      {
        heading: 'Data Baseline',
        rows: [
          { label: 'Σ Skor baseline', value: f6(base.total) },
          { label: 'n baseline',      value: `${base.resp} responden` },
          { label: 'Rata-rata baseline', value: f6(base.total / base.resp) },
        ],
      },
      {
        heading: 'Jawaban Anda (+1 responden virtual)',
        rows: [
          vals.length > 0
            ? `Rata-rata jawaban Anda untuk ${vals.length} butir pertanyaan ${cId}.`
            : 'Tidak ada data jawaban tersimpan.',
          { label: 'Rata-rata jawaban Anda', value: f6(userAvg), highlight: 'orange' },
        ],
      },
      {
        heading: 'Penggabungan (N = 85 + 1 = 86)',
        rows: [
          { label: 'Σ Skor baru',   value: `${f6(base.total)} + ${f6(userAvg)} = ${f6(totalScore)}` },
          { label: 'n baru',        value: `${base.resp} + 1 = ${validResp}` },
          { label: `X = ${f6(totalScore)} ÷ ${validResp}`, value: f6(xij), isFinal: true },
        ],
      },
    ]
  } else {
    // Wallet TIDAK dipilih user — murni baseline
    return [
      {
        heading: `Matriks Keputusan X[${wLabel}][${cId}]`,
        rows: [
          { label: 'E-Wallet',  value: `${wLabel} (tidak dipilih)` },
          { label: 'Kriteria',  value: `${cId} — ${cInfo?.label || ''}` },
          '📊 Anda tidak memilih e-wallet ini, sehingga menggunakan data baseline murni.',
          'Rumus: X = Σ Skor Baseline ÷ n Baseline',
        ],
      },
      {
        heading: 'Data Baseline (85 Responden)',
        rows: [
          { label: 'Σ Skor baseline', value: f6(base.total) },
          { label: 'n baseline',      value: `${base.resp} responden` },
          { label: `X = ${f6(base.total)} ÷ ${base.resp}`, value: f6(xij), isFinal: true },
        ],
      },
      {
        heading: 'Catatan',
        rows: [
          'Nilai ini tetap diikutsertakan dalam perhitungan normalisasi dan TOPSIS',
          'agar perbandingan antar semua e-wallet tetap valid.',
        ],
      },
    ]
  }
}

export default function TransparencyModal({ isOpen, onClose, details, selectedWallets, scores }) {
  if (!details) return null

  const {
    decisionMatrix:   X,
    normalizedMatrix: R,
    weightedMatrix:   V,
    idealSolutions,
    ranking,
    criteria,
    wallets,
    weight,
  } = details

  const fmt = (n) => String(Number(n))
  const f4   = fmt // alias tidak terpakai, tetap deklarasi agar tidak error

  const th = { padding: '8px 10px', whiteSpace: 'nowrap', fontSize: '0.82rem' }
  const td = { padding: '6px 10px', textAlign: 'center', fontSize: '0.82rem', fontFamily: 'var(--font-mono)' }

  const displayWallets = selectedWallets && selectedWallets.length > 0 ? selectedWallets : wallets
  const sorted = [...ranking].sort((a, b) => a.rank - b.rank)

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Detail Perhitungan AHP-TOPSIS" maxWidth="900px">

      {/* Hint */}
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px',
        background: 'var(--color-primary)18', border: '1px solid var(--color-primary)44',
        borderRadius: '8px', padding: '6px 14px', fontSize: '0.81rem',
        color: 'var(--color-primary)', marginBottom: '1.5rem',
      }}>
        <span>🖱️</span>
        <span><strong>Klik</strong> angka bergaris bawah untuk melihat detail perhitungannya</span>
      </div>

      {/* ── Penjelasan metode penggabungan ── */}
      <div style={{
        background: '#ffffff08', border: '1px solid #ffffff15',
        borderRadius: '10px', padding: '1rem 1.2rem', marginBottom: '1.5rem',
        fontSize: '0.83rem', lineHeight: 1.7,
      }}>
        <div style={{ fontWeight: 700, marginBottom: '0.4rem', color: 'var(--color-primary)' }}>
          ℹ️ Cara Penggabungan Data Anda + Baseline
        </div>
        <div style={{ color: 'var(--color-text-muted)' }}>
          Setiap e-wallet yang <strong style={{ color: '#22c55e' }}>Anda pilih</strong> mendapat satu responden virtual:
          &nbsp;<code style={{ background: '#ffffff12', padding: '1px 6px', borderRadius: '4px', fontSize: '0.8rem' }}>
            X = (Σ Skor Baseline + Rata-rata Jawaban Anda) ÷ (n Baseline + 1)
          </code>
          <br />
          E-wallet yang <strong>tidak Anda pilih</strong> menggunakan data baseline murni:
          &nbsp;<code style={{ background: '#ffffff12', padding: '1px 6px', borderRadius: '4px', fontSize: '0.8rem' }}>
            X = Σ Skor Baseline ÷ n Baseline
          </code>
        </div>
        <div style={{ marginTop: '0.5rem', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {wallets.map((w) => {
            const isPicked = selectedWallets?.includes(w)
            return (
              <span key={w} style={{
                fontSize: '0.78rem', padding: '2px 10px', borderRadius: '999px',
                background: isPicked ? '#22c55e22' : '#ffffff10',
                color: isPicked ? '#22c55e' : 'var(--color-text-muted)',
                border: `1px solid ${isPicked ? '#22c55e66' : '#ffffff15'}`,
              }}>
                {isPicked ? '✅ ' : ''}{WALLETS[w]?.label}
                {isPicked ? ' (+1 resp)' : ` (baseline / n=${BASELINE[w]?.[criteria[0]]?.resp})`}
              </span>
            )
          })}
        </div>
      </div>

      {/* ── 1. Matriks X ── */}
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '0.3rem', color: 'var(--color-primary)' }}>1. Matriks Keputusan (X)</h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', marginBottom: '0.75rem' }}>
          Klik setiap angka untuk melihat apakah nilai tersebut murni baseline atau sudah digabung dengan jawaban Anda.
        </p>
        <div style={{ overflowX: 'auto', border: '1px solid var(--color-border)', borderRadius: '8px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: 'var(--color-surface)' }}>
              <tr>
                <th style={{ ...th, textAlign: 'left' }}>Alternatif</th>
                {criteria.map((c) => {
                  const cInfo = CRITERIA.find((x) => x.id === c)
                  return <th key={c} style={th} title={cInfo?.label}>{c}</th>
                })}
              </tr>
            </thead>
            <tbody>
              {wallets.map((w) => {
                const isPicked = selectedWallets?.includes(w)
                return (
                  <tr key={w} style={{ background: isPicked ? '#22c55e08' : undefined }}>
                    <td style={{ ...td, fontWeight: 600, textAlign: 'left', fontFamily: 'inherit' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{
                          width: 6, height: 6, borderRadius: '50%',
                          background: isPicked ? '#22c55e' : 'transparent',
                          border: isPicked ? 'none' : '1px solid #ffffff30',
                          flexShrink: 0,
                        }} />
                        {WALLETS[w]?.label || w}
                      </span>
                    </td>
                    {criteria.map((c) => (
                      <td key={c} style={td}>
                        <ClickNum
                          title={`X[${WALLETS[w]?.label}][${c}]`}
                          sections={buildXSection(w, c, X[w][c], selectedWallets, scores)}
                          accent={isPicked ? 'green' : 'primary'}
                        >
                          {fmt(X[w][c])}
                        </ClickNum>
                      </td>
                    ))}
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── 2. Matriks R ── */}
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '0.3rem', color: 'var(--color-primary)' }}>2. Matriks Normalisasi (R)</h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', marginBottom: '0.75rem' }}>
          R[i][j] = X[i][j] ÷ √(Σ X[k][j]²) — dihitung atas seluruh 4 alternatif.
        </p>
        <div style={{ overflowX: 'auto', border: '1px solid var(--color-border)', borderRadius: '8px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: 'var(--color-surface)' }}>
              <tr>
                <th style={{ ...th, textAlign: 'left' }}>Alternatif</th>
                {criteria.map((c) => <th key={c} style={th}>{c}</th>)}
              </tr>
            </thead>
            <tbody>
              {wallets.map((w) => (
                <tr key={w}>
                  <td style={{ ...td, fontWeight: 600, textAlign: 'left', fontFamily: 'inherit' }}>
                    {WALLETS[w]?.label || w}
                  </td>
                  {criteria.map((c) => (
                    <td key={c} style={td}>
                      <ClickNum
                        title={`R[${WALLETS[w]?.label}][${c}]`}
                        sections={normSection(w, c, X[w][c], R[w][c], X, wallets)}
                        accent="orange"
                      >
                        {fmt(R[w][c])}
                      </ClickNum>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── 3. Matriks V ── */}
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '0.3rem', color: 'var(--color-primary)' }}>3. Matriks Berbobot (V)</h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', marginBottom: '0.75rem' }}>
          V[i][j] = w × R[i][j] — bobot w = 1/9 (equal weight AHP).
        </p>
        <div style={{ overflowX: 'auto', border: '1px solid var(--color-border)', borderRadius: '8px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: 'var(--color-surface)' }}>
              <tr>
                <th style={{ ...th, textAlign: 'left' }}>Alternatif</th>
                {criteria.map((c) => <th key={c} style={th}>{c}</th>)}
              </tr>
            </thead>
            <tbody>
              {wallets.map((w) => (
                <tr key={w}>
                  <td style={{ ...td, fontWeight: 600, textAlign: 'left', fontFamily: 'inherit' }}>
                    {WALLETS[w]?.label || w}
                  </td>
                  {criteria.map((c) => (
                    <td key={c} style={td}>
                      <ClickNum
                        title={`V[${WALLETS[w]?.label}][${c}]`}
                        sections={weightSection(w, c, X[w][c], R[w][c], V[w][c], weight)}
                        accent="primary"
                      >
                        {fmt(V[w][c])}
                      </ClickNum>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── 4. Solusi Ideal ── */}
      <div style={{ marginBottom: '2rem' }}>
        <h3 style={{ marginBottom: '0.3rem', color: 'var(--color-primary)' }}>4. Solusi Ideal Positif (A⁺) &amp; Negatif (A⁻)</h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', marginBottom: '0.75rem' }}>
          A⁺[j] = max V[k][j] &nbsp;|&nbsp; A⁻[j] = min V[k][j]
        </p>
        <div style={{ overflowX: 'auto', border: '1px solid var(--color-border)', borderRadius: '8px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: 'var(--color-surface)' }}>
              <tr>
                <th style={{ ...th, textAlign: 'left' }}>Solusi Ideal</th>
                {criteria.map((c) => <th key={c} style={th}>{c}</th>)}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ ...td, fontWeight: 600, color: '#22c55e', textAlign: 'left', fontFamily: 'inherit' }}>A⁺ (Positif)</td>
                {criteria.map((c) => (
                  <td key={c} style={td}>
                    <ClickNum title={`A⁺[${c}]`} sections={idealSection(c, true, V, wallets)} accent="green">
                      {fmt(idealSolutions.A_plus[c])}
                    </ClickNum>
                  </td>
                ))}
              </tr>
              <tr>
                <td style={{ ...td, fontWeight: 600, color: '#ef4444', textAlign: 'left', fontFamily: 'inherit' }}>A⁻ (Negatif)</td>
                {criteria.map((c) => (
                  <td key={c} style={td}>
                    <ClickNum title={`A⁻[${c}]`} sections={idealSection(c, false, V, wallets)} accent="red">
                      {fmt(idealSolutions.A_minus[c])}
                    </ClickNum>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* ── 5-6. D+, D-, Ci ── */}
      <div style={{ marginBottom: '0.5rem' }}>
        <h3 style={{ marginBottom: '0.3rem', color: 'var(--color-primary)' }}>5 &amp; 6. Jarak Euclidean &amp; Nilai Preferensi (Ci)</h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', marginBottom: '0.75rem' }}>
          D⁺ = √Σ(V−A⁺)² &nbsp;|&nbsp; D⁻ = √Σ(V−A⁻)² &nbsp;|&nbsp; Ci = D⁻ ÷ (D⁺+D⁻)
        </p>
        <div style={{ overflowX: 'auto', border: '1px solid var(--color-border)', borderRadius: '8px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ background: 'var(--color-surface)' }}>
              <tr>
                <th style={th}>Rank</th>
                <th style={{ ...th, textAlign: 'left' }}>E-Wallet</th>
                <th style={th}>D⁺</th>
                <th style={th}>D⁻</th>
                <th style={th}>Ci</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((row) => (
                <tr key={row.wallet}>
                  <td style={{ ...td, fontFamily: 'inherit' }}>
                    <span style={{
                      display: 'inline-block', padding: '2px 10px', borderRadius: '999px',
                      background: row.rank === 1 ? '#fbbf24' : row.rank === 2 ? '#94a3b8' : row.rank === 3 ? '#cd7c45' : 'var(--color-surface)',
                      color: row.rank <= 3 ? '#111' : 'var(--color-text)', fontWeight: 700, fontSize: '0.78rem',
                    }}>
                      #{row.rank}
                    </span>
                  </td>
                  <td style={{ ...td, fontWeight: 600, textAlign: 'left', fontFamily: 'inherit' }}>
                    {WALLETS[row.wallet]?.label || row.wallet}
                  </td>
                  <td style={td}>
                    <ClickNum
                      title={`D⁺ — ${WALLETS[row.wallet]?.label}`}
                      sections={distSection(row.wallet, true, V, idealSolutions.A_plus, criteria, row.dPlus)}
                      accent="red"
                    >
                      {fmt(row.dPlus)}
                    </ClickNum>
                  </td>
                  <td style={td}>
                    <ClickNum
                      title={`D⁻ — ${WALLETS[row.wallet]?.label}`}
                      sections={distSection(row.wallet, false, V, idealSolutions.A_minus, criteria, row.dMinus)}
                      accent="green"
                    >
                      {fmt(row.dMinus)}
                    </ClickNum>
                  </td>
                  <td style={{ ...td, fontWeight: 'bold', color: 'var(--color-primary)' }}>
                    <ClickNum
                      title={`Ci — ${WALLETS[row.wallet]?.label}`}
                      sections={ciSection(row.wallet, row.dPlus, row.dMinus, row.ci, row.rank)}
                      accent="primary"
                    >
                      {fmt(row.ci)}
                    </ClickNum>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </Modal>
  )
}
