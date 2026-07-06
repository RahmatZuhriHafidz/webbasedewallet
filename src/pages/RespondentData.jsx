// src/pages/RespondentData.jsx
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { fetchWebsiteResponses } from '../lib/surveyService'
import { WALLETS } from '../constants/wallets'
import { CRITERIA_IDS } from '../constants/criteria'
import Loader from '../components/ui/Loader'

const anonymizeEmail = (email) => {
  if (!email) return '-'
  const [user, domain] = email.split('@')
  if (!domain) return email
  if (user.length <= 3) return `${user[0]}***@${domain}`
  return `${user.substring(0, 3)}***@${domain}`
}

export default function RespondentData() {
  const [responses, setResponses] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  useEffect(() => {
    window.scrollTo(0, 0)
    fetchWebsiteResponses()
      .then(data => setResponses(data))
      .catch(err => console.error('Fetch error:', err))
      .finally(() => setLoading(false))
  }, [])

  // Flatten logic
  const flatData = responses.flatMap(resp => {
    const { nama, email, created_at, selected_wallets, scores } = resp
    return (selected_wallets || []).map(walletId => {
      const walletScores = scores[walletId] || {}
      const rowScores = {}
      CRITERIA_IDS.forEach(c => {
        const cScores = walletScores[c]
        let avg = 0
        if (typeof cScores === 'object' && cScores !== null) {
          const vals = Object.values(cScores).filter(v => typeof v === 'number' && v > 0)
          avg = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : 0
        } else {
          avg = Number(cScores) || 0
        }
        rowScores[c] = avg
      })
      return {
        id: `${resp.id}-${walletId}`,
        nama,
        email,
        date: created_at ? new Date(created_at).toLocaleDateString('id-ID') : '-',
        walletId,
        scores: rowScores
      }
    })
  }).sort((a, b) => new Date(b.date) - new Date(a.date))

  // Pagination
  const totalPages = Math.ceil(flatData.length / itemsPerPage)
  const currentItems = flatData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  const th = { padding: '12px 10px', border: '1px solid var(--color-border)', textAlign: 'center', fontSize: '0.8rem', background: 'var(--color-surface)' }
  const td = { padding: '10px 10px', border: '1px solid var(--color-border)', textAlign: 'center', fontSize: '0.8rem' }

  if (loading) return <Loader />

  return (
    <div style={{ padding: '6rem 0 4rem 0', minHeight: '100vh' }}>
      <div className="container">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h1 className="text-gradient" style={{ marginBottom: '0.5rem' }}>Data Responden Website</h1>
              <p className="text-muted">Daftar lengkap penilaian responden yang mengisi survey melalui aplikasi ini.</p>
            </div>
            <Link to="/statistik" className="btn" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem', background: 'transparent', border: '1px solid var(--color-border)' }}>
              ← Kembali ke Statistik
            </Link>
          </div>

          {flatData.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
              <p className="text-muted">Belum ada data responden website.</p>
            </div>
          ) : (
            <>
              <div className="card card--elevated" style={{ padding: 0, overflowX: 'auto', border: '1px solid var(--color-border)' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ ...th, width: '50px' }}>No</th>
                      <th style={th}>Tanggal</th>
                      <th style={{ ...th, textAlign: 'left' }}>Nama</th>
                      <th style={{ ...th, textAlign: 'left' }}>Email</th>
                      <th style={th}>E-Wallet</th>
                      {CRITERIA_IDS.map(c => <th key={c} style={th}>{c}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {currentItems.map((row, idx) => (
                      <tr key={row.id}>
                        <td style={td}>{(currentPage - 1) * itemsPerPage + idx + 1}</td>
                        <td style={td}>{row.date}</td>
                        <td style={{ ...td, textAlign: 'left', fontWeight: 600 }}>{row.nama || 'Anonim'}</td>
                        <td style={{ ...td, textAlign: 'left', color: 'var(--color-text-muted)' }}>{anonymizeEmail(row.email)}</td>
                        <td style={{ ...td, fontWeight: 700, color: 'var(--color-primary)' }}>{WALLETS[row.walletId]?.label}</td>
                        {CRITERIA_IDS.map(c => (
                          <td key={c} style={{ 
                            ...td, 
                            fontFamily: 'var(--font-mono)',
                            background: row.scores[c] >= 4 ? 'rgba(34, 197, 94, 0.05)' : row.scores[c] <= 2 ? 'rgba(239, 68, 68, 0.04)' : 'transparent'
                          }}>
                            {row.scores[c].toFixed(2)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination UI */}
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '2rem' }}>
                <button 
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => p - 1)}
                  style={{
                    padding: '0.5rem 1rem',
                    background: 'var(--color-bg-card)',
                    border: '1px solid var(--color-border)',
                    color: currentPage === 1 ? 'var(--color-text-dim)' : 'var(--color-text)',
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  ◄ SEBELUMNYA
                </button>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}>
                  HALAMAN <span style={{ color: 'var(--color-primary)', fontWeight: 'bold' }}>{currentPage}</span> DARI {totalPages}
                </div>
                <button 
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(p => p + 1)}
                  style={{
                    padding: '0.5rem 1rem',
                    background: 'var(--color-bg-card)',
                    border: '1px solid var(--color-border)',
                    color: currentPage === totalPages ? 'var(--color-text-dim)' : 'var(--color-text)',
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  SELANJUTNYA ►
                </button>
              </div>
              <p className="text-center text-muted" style={{ marginTop: '1rem', fontSize: '0.8rem' }}>
                Menampilkan {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, flatData.length)} dari {flatData.length} penilaian
              </p>
            </>
          )}
        </motion.div>
      </div>
    </div>
  )
}
