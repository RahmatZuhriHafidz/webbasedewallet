import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BASELINE } from '../constants/baseline'
import { WALLETS }  from '../constants/wallets'
import { CRITERIA } from '../constants/criteria'
import { runTOPSIS } from '../engine'
import RankingCard from '../components/result/RankingCard'
import ClickNum   from '../components/ui/ClickNum'
import {
  xSection, normSection, weightSection,
  idealSection, distSection, ciSection,
} from '../utils/calcSections'
import { fetchWebsiteResponses } from '../lib/surveyService'
import { aggregateWebsiteResponses, combineWithBaseline } from '../lib/aggregateResponses'
import Loader from '../components/ui/Loader'
import { Link } from 'react-router-dom'

const TABS = [
  { id: 'all',      label: 'All',      icon: '🌐' },
  { id: 'baseline', label: 'Baseline', icon: '📋' },
  { id: 'website',  label: 'Website',  icon: '💻' },
]


export default function BaselineStats() {
  const [activeTab, setActiveTab]           = useState('all')
  const [results, setResults]               = useState(null)
  const [websiteResponses, setWebsiteResponses] = useState([])
  const [loadingWeb, setLoadingWeb]         = useState(true)

  // Fetch website responses dari Supabase sekali saat mount
  useEffect(() => {
    window.scrollTo(0, 0)
    fetchWebsiteResponses()
      .then((data) => setWebsiteResponses(data))
      .catch((err) => console.error('Gagal fetch responses:', err))
      .finally(() => setLoadingWeb(false))
  }, [])

  // Hitung ulang TOPSIS setiap kali tab atau websiteResponses berubah
  useEffect(() => {
    if (loadingWeb) return

    let baselineOverride = null
    if (activeTab === 'website') {
      const agg = aggregateWebsiteResponses(websiteResponses)
      baselineOverride = agg
    } else if (activeTab === 'all') {
      const agg = aggregateWebsiteResponses(websiteResponses)
      baselineOverride = combineWithBaseline(agg)
    }
    // activeTab === 'baseline' → baselineOverride tetap null (gunakan BASELINE hardcoded)

    setResults(runTOPSIS({}, [], baselineOverride))
  }, [activeTab, websiteResponses, loadingWeb])

  const baselineCount = 85
  const websiteCount  = websiteResponses.length
  const getRespondentInfo = () => {
    if (activeTab === 'baseline') return { total: baselineCount, label: `${baselineCount} responden baseline (Google Form)` }
    if (activeTab === 'website')  return { total: websiteCount,  label: websiteCount > 0 ? `${websiteCount} responden dari website` : 'Belum ada responden website' }
    return {
      total: baselineCount + websiteCount,
      label: `${baselineCount + websiteCount} responden (${baselineCount} baseline + ${websiteCount} website)`,
    }
  }



  if (loadingWeb) return <Loader />
  if (!results) return null

  const fmt     = (n) => String(Number(n))
  const wIds    = Object.keys(BASELINE)
  const { decisionMatrix: X, normalizedMatrix: R, weightedMatrix: V,
          idealSolutions, ranking, criteria, weight } = results

  // Shared table cell style
  const th = { padding: '8px 10px', border: '1px solid var(--color-border)', textAlign: 'center', fontSize: '0.83rem' }
  const td = { padding: '6px 10px', border: '1px solid var(--color-border)', textAlign: 'center', fontSize: '0.83rem' }

  const sorted = [...ranking].sort((a, b) => a.rank - b.rank)

  return (
    <div style={{ padding: '6rem 0 4rem 0', minHeight: '100vh' }}>
      <div className="container">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} style={{ marginBottom: '2rem' }}>
          <h1 className="text-gradient" style={{ marginBottom: '0.75rem' }}>
            Detail Perhitungan AHP-TOPSIS
          </h1>
          <p className="text-muted" style={{ maxWidth: '800px', marginBottom: '1.25rem' }}>
            Penjabaran langkah demi langkah metode AHP-TOPSIS. Pilih sumber data untuk melihat pengaruhnya terhadap perangkingan.
          </p>

          {/* Tab Toggle */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
            {TABS.map((tab) => (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '0.5rem 1.25rem',
                  borderRadius: '999px',
                  border: '1px solid',
                  borderColor: activeTab === tab.id ? 'var(--color-primary)' : 'var(--color-border)',
                  background: activeTab === tab.id ? 'var(--color-primary)' : 'transparent',
                  color: activeTab === tab.id ? '#fff' : 'var(--color-text)',
                  cursor: 'pointer',
                  fontSize: '0.88rem',
                  fontWeight: activeTab === tab.id ? 700 : 400,
                  transition: 'all 0.2s ease',
                  display: 'flex', alignItems: 'center', gap: '0.4rem',
                }}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Respondent Badge */}
          {!loadingWeb && (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              background: 'var(--color-primary)18', border: '1px solid var(--color-primary)44',
              borderRadius: '8px', padding: '6px 14px', fontSize: '0.82rem', color: 'var(--color-primary)',
              marginBottom: '0.75rem',
            }}>
              <span>👥</span>
              <span><strong>{getRespondentInfo().total}</strong> — {getRespondentInfo().label}</span>
            </div>
          )}
          {loadingWeb && (
            <div style={{ fontSize: '0.82rem', color: 'var(--color-muted, #888)', marginBottom: '0.75rem' }}>
              ⏳ Memuat data responden website...
            </div>
          )}

          {/* Empty state untuk tab website */}
          {activeTab === 'website' && !loadingWeb && websiteResponses.length === 0 && (
            <div style={{
              background: 'var(--color-surface)', border: '1px dashed var(--color-border)',
              borderRadius: '12px', padding: '2rem', textAlign: 'center',
              color: 'var(--color-muted, #888)', marginBottom: '1rem',
            }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📭</div>
              <p>Belum ada responden yang mengisi survey melalui website.</p>
              <p style={{ fontSize: '0.82rem' }}>Bagikan link aplikasi ini untuk mulai mengumpulkan data.</p>
            </div>
          )}

          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            background: 'var(--color-primary)18', border: '1px solid var(--color-primary)44',
            borderRadius: '8px', padding: '6px 14px', fontSize: '0.82rem', color: 'var(--color-primary)',
          }}>
            <span>🖱️</span>
            <span><strong>Klik</strong> angka yang bergaris bawah titik untuk melihat detail perhitungannya</span>
          </div>
        </motion.div>

        {/* ══ 1. MATRIKS X ══ */}
        <motion.div className="card card--elevated" style={{ marginBottom: '2rem' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
          <h3 style={{ marginBottom: '0.4rem', color: 'var(--color-primary)' }}>Langkah 1: Matriks Keputusan (X)</h3>
          <p className="text-muted" style={{ fontSize: '0.82rem', marginBottom: '1rem' }}>
            X[i][j] = Σ Skor ÷ n — rata-rata Likert baseline per alternatif per kriteria.
          </p>
          <div style={{ overflowX: 'auto', border: '1px solid var(--color-border)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem' }}>
              <thead style={{ background: 'var(--color-surface)' }}>
                <tr>
                  <th style={{ ...th, textAlign: 'left' }}>Alternatif</th>
                  {criteria.map((c) => <th key={c} style={th}>{c}</th>)}
                </tr>
              </thead>
              <tbody>
                {wIds.map((w) => (
                  <tr key={w}>
                    <td style={{ ...td, fontWeight: 'bold', textAlign: 'left' }}>{WALLETS[w].label}</td>
                    {criteria.map((c) => {
                      const d = BASELINE[w][c]
                      return (
                        <td key={c} style={{ ...td, fontFamily: 'var(--font-mono)' }}>
                          <ClickNum title={`X[${WALLETS[w].label}][${c}]`}
                            sections={xSection(w, c, X[w][c], { totalScore: d.total, validResp: d.resp, isUserAdded: false })}
                            accent="primary">
                            {fmt(X[w][c])}
                          </ClickNum>
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* ══ 2. MATRIKS R ══ */}
        <motion.div className="card card--elevated" style={{ marginBottom: '2rem' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
          <h3 style={{ marginBottom: '0.4rem', color: 'var(--color-primary)' }}>Langkah 2: Matriks Normalisasi (R)</h3>
          <p className="text-muted" style={{ fontSize: '0.82rem', marginBottom: '1rem' }}>
            R[i][j] = X[i][j] ÷ √(Σ X[k][j]²) — normalisasi Euclidean per kolom.
          </p>
          <div style={{ overflowX: 'auto', border: '1px solid var(--color-border)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem' }}>
              <thead style={{ background: 'var(--color-surface)' }}>
                <tr>
                  <th style={{ ...th, textAlign: 'left' }}>Alternatif</th>
                  {criteria.map((c) => <th key={c} style={th}>{c}</th>)}
                </tr>
              </thead>
              <tbody>
                {wIds.map((w) => (
                  <tr key={w}>
                    <td style={{ ...td, fontWeight: 'bold', textAlign: 'left' }}>{WALLETS[w].label}</td>
                    {criteria.map((c) => (
                      <td key={c} style={{ ...td, fontFamily: 'var(--font-mono)' }}>
                        <ClickNum title={`R[${WALLETS[w].label}][${c}]`}
                          sections={normSection(w, c, X[w][c], R[w][c], X, wIds)}
                          accent="orange">
                          {fmt(R[w][c])}
                        </ClickNum>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* ══ 3. MATRIKS V ══ */}
        <motion.div className="card card--elevated" style={{ marginBottom: '2rem' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <h3 style={{ marginBottom: '0.4rem', color: 'var(--color-primary)' }}>Langkah 3: Matriks Berbobot (V) — w = 1/9</h3>
          <p className="text-muted" style={{ fontSize: '0.82rem', marginBottom: '1rem' }}>
            V[i][j] = w × R[i][j] — bobot equal weight AHP.
          </p>
          <div style={{ overflowX: 'auto', border: '1px solid var(--color-border)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem' }}>
              <thead style={{ background: 'var(--color-surface)' }}>
                <tr>
                  <th style={{ ...th, textAlign: 'left' }}>Alternatif</th>
                  {criteria.map((c) => <th key={c} style={th}>{c}</th>)}
                </tr>
              </thead>
              <tbody>
                {wIds.map((w) => (
                  <tr key={w}>
                    <td style={{ ...td, fontWeight: 'bold', textAlign: 'left' }}>{WALLETS[w].label}</td>
                    {criteria.map((c) => (
                      <td key={c} style={{ ...td, fontFamily: 'var(--font-mono)' }}>
                        <ClickNum title={`V[${WALLETS[w].label}][${c}]`}
                          sections={weightSection(w, c, X[w][c], R[w][c], V[w][c], weight)}
                          accent="primary">
                          {fmt(V[w][c])}
                        </ClickNum>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* ══ 4. A+ A- ══ */}
        <motion.div className="card card--elevated" style={{ marginBottom: '2rem' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}>
          <h3 style={{ marginBottom: '0.4rem', color: 'var(--color-primary)' }}>Langkah 4: Solusi Ideal Positif (A⁺) &amp; Negatif (A⁻)</h3>
          <p className="text-muted" style={{ fontSize: '0.82rem', marginBottom: '1rem' }}>
            A⁺[j] = max V[k][j] &nbsp;|&nbsp; A⁻[j] = min V[k][j]
          </p>
          <div style={{ overflowX: 'auto', border: '1px solid var(--color-border)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem' }}>
              <thead style={{ background: 'var(--color-surface)' }}>
                <tr>
                  <th style={{ ...th, textAlign: 'left' }}>Solusi Ideal</th>
                  {criteria.map((c) => <th key={c} style={th}>{c}</th>)}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{ ...td, fontWeight: 'bold', color: '#22c55e', textAlign: 'left' }}>A⁺ (Ideal+)</td>
                  {criteria.map((c) => (
                    <td key={c} style={{ ...td, fontFamily: 'var(--font-mono)' }}>
                      <ClickNum title={`A⁺[${c}]`}
                        sections={idealSection(c, true, V, wIds)}
                        accent="green">
                        {fmt(idealSolutions.A_plus[c])}
                      </ClickNum>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td style={{ ...td, fontWeight: 'bold', color: '#ef4444', textAlign: 'left' }}>A⁻ (Ideal-)</td>
                  {criteria.map((c) => (
                    <td key={c} style={{ ...td, fontFamily: 'var(--font-mono)' }}>
                      <ClickNum title={`A⁻[${c}]`}
                        sections={idealSection(c, false, V, wIds)}
                        accent="red">
                        {fmt(idealSolutions.A_minus[c])}
                      </ClickNum>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* ══ 5-6. D+ D- Ci ══ */}
        <motion.div className="card card--elevated" style={{ marginBottom: '2rem' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
          <h3 style={{ marginBottom: '0.4rem', color: 'var(--color-primary)' }}>Langkah 5 &amp; 6: Jarak Euclidean &amp; Nilai Preferensi (Ci)</h3>
          <p className="text-muted" style={{ fontSize: '0.82rem', marginBottom: '1rem' }}>
            D⁺ = √Σ(V−A⁺)² &nbsp;|&nbsp; D⁻ = √Σ(V−A⁻)² &nbsp;|&nbsp; Ci = D⁻ ÷ (D⁺ + D⁻)
          </p>
          <div style={{ overflowX: 'auto', border: '1px solid var(--color-border)' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.83rem' }}>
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
                    <td style={td}>
                      <span style={{
                        display: 'inline-block', padding: '2px 10px', borderRadius: '999px',
                        background: row.rank === 1 ? '#fbbf24' : row.rank === 2 ? '#94a3b8' : row.rank === 3 ? '#cd7c45' : 'var(--color-surface)',
                        color: row.rank <= 3 ? '#111' : 'var(--color-text)', fontWeight: 700, fontSize: '0.8rem',
                      }}>
                        #{row.rank}
                      </span>
                    </td>
                    <td style={{ ...td, textAlign: 'left', fontWeight: 600 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span style={{ width: 14, height: 14, borderRadius: 3, background: WALLETS[row.wallet].bgColor, color: WALLETS[row.wallet].color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', fontWeight: 700, flexShrink: 0 }}>
                          {WALLETS[row.wallet].label[0]}
                        </span>
                        {WALLETS[row.wallet].label}
                      </span>
                    </td>
                    <td style={{ ...td, fontFamily: 'var(--font-mono)' }}>
                      <ClickNum title={`D⁺ — ${WALLETS[row.wallet].label}`}
                        sections={distSection(row.wallet, true, V, idealSolutions.A_plus, criteria, row.dPlus)}
                        accent="red">
                        {String(row.dPlus)}
                      </ClickNum>
                    </td>
                    <td style={{ ...td, fontFamily: 'var(--font-mono)' }}>
                      <ClickNum title={`D⁻ — ${WALLETS[row.wallet].label}`}
                        sections={distSection(row.wallet, false, V, idealSolutions.A_minus, criteria, row.dMinus)}
                        accent="green">
                        {String(row.dMinus)}
                      </ClickNum>
                    </td>
                    <td style={{ ...td, fontFamily: 'var(--font-mono)', fontWeight: 'bold', color: 'var(--color-primary)' }}>
                      <ClickNum title={`Ci — ${WALLETS[row.wallet].label}`}
                        sections={ciSection(row.wallet, row.dPlus, row.dMinus, row.ci, row.rank)}
                        accent="primary">
                        {String(row.ci)}
                      </ClickNum>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* ══ 7. Ranking ══ */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.35 }}>
          <h3 style={{ marginBottom: '1rem', color: 'var(--color-primary)' }}>Peringkat Akhir Tervalidasi</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1rem' }}>
            {results.ranking.map((row) => (
              <RankingCard key={row.wallet} rank={row.rank} walletId={row.wallet} ci={row.ci} />
            ))}
          </div>
        </motion.div>
        {/* ══ 8. Link ke Detail ══ */}
        {(activeTab === 'website' || activeTab === 'all') && websiteResponses.length > 0 && (
          <div style={{ textAlign: 'center', marginTop: '3rem' }}>
            <Link to="/data-responden" className="btn btn--primary" style={{ padding: '1rem 2rem' }}>
              LIHAT DETAIL PENILAIAN RESPONDEN Website →
            </Link>
          </div>
        )}

      </div>
    </div>
  )
}
