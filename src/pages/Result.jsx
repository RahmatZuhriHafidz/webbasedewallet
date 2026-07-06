// src/pages/Result.jsx
import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'
import { RefreshCw, Download, Info } from 'lucide-react'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

import Button from '../components/ui/Button'
import RankingCard from '../components/result/RankingCard'
import BarChartCi from '../components/result/BarChartCi'
import RadarChartCriteria from '../components/result/RadarChartCriteria'
import DetailTable from '../components/result/DetailTable'
import TransparencyModal from '../components/result/TransparencyModal'
import { WALLETS } from '../constants/wallets'
import styles from './Result.module.css'

export default function Result() {
  const { state, dispatch } = useApp()
  const navigate = useNavigate()
  const resultRef = useRef(null)
  
  const [modalOpen, setModalOpen] = useState(false)
  const [isExporting, setIsExporting] = useState(false)

  const { results, selectedWallets, identity, scores } = state

  useEffect(() => {
    window.scrollTo(0, 0)
    if (!results || !results.ranking || results.ranking.length === 0) {
      navigate('/')
    }
  }, [results, navigate])

  if (!results || !results.ranking) return null

  const handleReset = () => {
    dispatch({ type: 'RESET' })
    navigate('/')
  }

  const handleExportPDF = async () => {
    if (!resultRef.current) return
    setIsExporting(true)
    
    try {
      resultRef.current.classList.add(styles.pdfMode)
      
      const canvas = await html2canvas(resultRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#050505'
      })
      
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      })
      
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
      pdf.save('Hasil_Rekomendasi_EWallet.pdf')
    } catch (err) {
      alert('Gagal membuat PDF. Silakan coba lagi.')
      console.error(err)
    } finally {
      resultRef.current.classList.remove(styles.pdfMode)
      setIsExporting(false)
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.3
      }
    }
  }

  const cardVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { ease: [0.19, 1, 0.22, 1], duration: 0.6 }
    }
  }

  return (
    <div className={styles.resultPage}>
      {/* Header Actions */}
      <div className="container">
        <motion.div 
          className={styles.topActions}
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          <Button onClick={handleReset} variant="outline">
            <RefreshCw size={18} /> Mulai Baru
          </Button>
          <Button onClick={handleExportPDF} disabled={isExporting}>
            <Download size={18} /> {isExporting ? 'Memproses...' : 'Export PDF'}
          </Button>
        </motion.div>
      </div>

      {/* Main Content to Export */}
      <div ref={resultRef} className={styles.printableArea}>
        <div className="container">
          <motion.div 
            className={styles.header}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="text-gradient">Hasil Rekomendasi E-Wallet</h1>
            <p className="text-muted">Berdasarkan perhitungan metode AHP-TOPSIS</p>
          </motion.div>

          {/* Identity Info */}
          {(identity?.nama || identity?.usia) && (
            <motion.div 
              className={styles.identityBox}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.5, ease: [0.19, 1, 0.22, 1] }}
              style={{ transformOrigin: 'left' }}
            >
              <h3>Data Responden</h3>
              <div className={styles.identityGrid}>
                {identity.nama && <div><strong>Nama:</strong> {identity.nama}</div>}
                {identity.jenisKelamin && <div><strong>Gender:</strong> {identity.jenisKelamin}</div>}
                {identity.usia && <div><strong>Usia:</strong> {identity.usia}</div>}
                {identity.pekerjaan && <div><strong>Pekerjaan:</strong> {identity.pekerjaan}</div>}
              </div>
            </motion.div>
          )}

          {/* Top Recommendation */}
          <motion.div 
            className={styles.rankingGrid}
            initial="hidden"
            animate="visible"
            variants={containerVariants}
          >
            {results.ranking.map((row) => (
              <motion.div key={row.wallet} variants={cardVariants}>
                <RankingCard 
                  rank={row.rank}
                  walletId={row.wallet}
                  ci={row.ci}
                />
              </motion.div>
            ))}
          </motion.div>

          <div className={styles.chartsGrid}>
            {/* Bar Chart Ci */}
            <motion.div 
              className="card card--elevated"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
            >
              <h3 className={styles.cardTitle}>Perbandingan Nilai Preferensi (Ci)</h3>
              <p className={styles.cardSub}>Semakin tinggi nilai Ci, semakin direkomendasikan.</p>
              <BarChartCi ranking={results.ranking} />
            </motion.div>

            {/* Radar Chart Criteria */}
            <motion.div 
              className="card card--elevated"
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 1.0, duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
            >
              <h3 className={styles.cardTitle}>Analisis Kriteria</h3>
              <p className={styles.cardSub}>Distribusi penilaian Anda pada setiap e-wallet.</p>
              <RadarChartCriteria decisionMatrix={results.decisionMatrix} />
            </motion.div>
          </div>

          {/* Detailed Table */}
          <motion.div 
            className="card"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
          >
            <div className={styles.tableHeaderRow}>
              <div>
                <h3 className={styles.cardTitle}>Detail Perhitungan TOPSIS</h3>
                <p className={styles.cardSub}>
                  Ringkasan jarak ideal dan nilai preferensi.
                  <span style={{ marginLeft: '8px', fontSize: '0.8rem', color: 'var(--color-primary)', opacity: 0.85 }}>
                    🖱️ Klik angka untuk detail perhitungan
                  </span>
                </p>
              </div>
              <Button onClick={() => setModalOpen(true)} variant="secondary" className="hide-in-pdf">
                <Info size={16} /> Lihat Matriks Lengkap
              </Button>
            </div>
            
            <DetailTable ranking={results.ranking} results={results} />
            
            <p style={{ marginTop: '1rem', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
              Metodologi menggunakan bobot AHP yang direkomendasikan oleh riset sebelumnya (Equal Weight).
            </p>
          </motion.div>
        </div>
      </div>

      <TransparencyModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)}
        details={results}
        selectedWallets={selectedWallets}
        scores={scores}
      />
    </div>
  )
}

