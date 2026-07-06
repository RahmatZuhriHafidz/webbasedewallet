// src/pages/Admin.jsx
//tess
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { fetchWebsiteResponses, deleteResponse } from '../lib/surveyService'
import { WALLETS } from '../constants/wallets'
import Loader from '../components/ui/Loader'

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [responses, setResponses] = useState([])
  const [loading, setLoading] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(null) // Stores the ID of response to delete
  const [isDeleting, setIsDeleting] = useState(false)

  const adminPassword = import.meta.env.VITE_ADMIN_PASSWORD || 'admin123'

  const handleLogin = (e) => {
    e.preventDefault()
    if (password === adminPassword) {
      setIsAuthenticated(true)
      loadData()
    } else {
      setError('Password salah!')
      setTimeout(() => setError(''), 3000)
    }
  }

  const loadData = async () => {
    setLoading(true)
    try {
      const data = await fetchWebsiteResponses()
      setResponses(data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)))
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!showDeleteModal) return
    setIsDeleting(true)
    try {
      await deleteResponse(showDeleteModal)
      setResponses(prev => prev.filter(r => r.id !== showDeleteModal))
      setShowDeleteModal(null)
    } catch (err) {
      alert('Gagal menghapus data: ' + err.message)
    } finally {
      setIsDeleting(false)
    }
  }

  const exportCSV = () => {
    if (responses.length === 0) return

    // Headers
    const headers = ['ID', 'Tanggal', 'Nama', 'Email', 'Jenis Kelamin', 'Usia', 'Pekerjaan', 'E-Wallets']

    // Rows
    const rows = responses.map(r => [
      r.id,
      new Date(r.created_at).toLocaleString('id-ID'),
      `"${r.nama || 'Anonim'}"`,
      r.email,
      r.jenis_kelamin || '-',
      r.usia || '-',
      `"${r.pekerjaan || '-'}"`,
      `"${(r.selected_wallets || []).map(w => WALLETS[w]?.label).join(', ')}"`
    ])

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n")
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", `data_responden_${new Date().toISOString().slice(0, 10)}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (!isAuthenticated) {
    return (
      <div className="container" style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
          style={{ width: '100%', maxWidth: '400px', padding: '2.5rem' }}
        >
          <h2 style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Admin Access</h2>
          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.8rem', color: 'var(--color-text-dim)' }}>MASTER PASSWORD</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                style={{
                  width: '100%',
                  padding: '1rem',
                  background: 'var(--color-bg)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-primary)',
                  fontFamily: 'var(--font-mono)',
                  outline: 'none'
                }}
                placeholder="••••••••"
              />
            </div>
            {error && <p style={{ color: 'var(--color-accent)', marginBottom: '1rem', fontSize: '0.8rem', textAlign: 'center' }}>{error}</p>}
            <button className="btn" style={{ width: '100%', padding: '1rem', background: 'var(--color-primary)', color: 'var(--color-bg)', fontWeight: 'bold' }}>
              ENTER DASHBOARD
            </button>
          </form>
        </motion.div>
      </div>
    )
  }

  return (
    <div style={{ padding: '6rem 0 4rem 0', minHeight: '100vh' }}>
      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '3rem' }}>
          <div>
            <h1 className="text-gradient" style={{ marginBottom: '0.5rem' }}>Admin Dashboard</h1>
            <p className="text-muted">Kelola data mentah responden dan ekspor laporan.</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button onClick={exportCSV} className="btn" style={{ background: 'transparent', border: '1px solid var(--color-primary)', color: 'var(--color-primary)', padding: '0.5rem 1.5rem' }}>
              EXPORT CSV
            </button>
          </div>
        </div>

        {loading ? <Loader /> : (
          <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  <th style={{ width: '50px' }}>No</th>
                  <th>Tanggal</th>
                  <th>Identitas</th>
                  <th>Kontak</th>
                  <th>Pilihan E-Wallet</th>
                  <th style={{ textAlign: 'center' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {responses.map((res, idx) => (
                  <tr key={res.id}>
                    <td style={{ textAlign: 'center', opacity: 0.5 }}>{idx + 1}</td>
                    <td>
                      <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>{new Date(res.created_at).toLocaleDateString()}</div>
                      <div style={{ fontSize: '0.7rem' }}>{new Date(res.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 'bold', color: 'var(--color-primary)' }}>{res.nama || 'Anonim'}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{res.pekerjaan || '-'} • {res.usia || '-'} Thn</div>
                    </td>
                    <td>
                      <div style={{ fontSize: '0.85rem' }}>{res.email}</div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {(res.selected_wallets || []).map(w => (
                          <span key={w} style={{ fontSize: '0.65rem', padding: '2px 6px', border: '1px solid var(--color-border)', borderRadius: '2px' }}>
                            {WALLETS[w]?.label}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        onClick={() => setShowDeleteModal(res.id)}
                        className="btn--danger"
                        style={{
                          background: 'transparent',
                          border: '1px solid var(--color-accent)',
                          color: 'var(--color-accent)',
                          padding: '0.4rem 0.8rem',
                          fontSize: '0.7rem',
                          cursor: 'pointer'
                        }}
                      >
                        HAPUS
                      </button>
                    </td>
                  </tr>
                ))}
                {responses.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '4rem' }} className="text-muted">
                      Belum ada data responden.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Custom Delete Modal */}
      <AnimatePresence>
        {showDeleteModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              top: 0, left: 0, right: 0, bottom: 0,
              background: 'rgba(0,0,0,0.85)',
              backdropFilter: 'blur(4px)',
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '2rem'
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="card"
              style={{
                maxWidth: '450px',
                width: '100%',
                border: '2px solid var(--color-accent)',
                textAlign: 'center'
              }}
            >
              <div style={{ color: 'var(--color-accent)', fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
              <h3 style={{ marginBottom: '1rem' }}>Konfirmasi Hapus</h3>
              <p style={{ marginBottom: '2rem' }}>
                Apakah Anda yakin ingin menghapus data responden ini? Tindakan ini <strong>tidak dapat dibatalkan</strong>.
              </p>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button
                  onClick={() => setShowDeleteModal(null)}
                  disabled={isDeleting}
                  className="btn"
                  style={{ flex: 1, background: 'var(--color-bg-elevated)', border: '1px solid var(--color-border)' }}
                >
                  BATAL
                </button>
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="btn"
                  style={{ flex: 1, background: 'var(--color-accent)', color: 'white', fontWeight: 'bold' }}
                >
                  {isDeleting ? 'MENGHAPUS...' : 'YA, HAPUS'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
