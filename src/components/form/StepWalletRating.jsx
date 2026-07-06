// src/components/form/StepWalletRating.jsx
import { useEffect, useRef } from 'react'
import { CRITERIA } from '../../constants/criteria'
import { WALLETS } from '../../constants/wallets'
import CriteriaCard from './CriteriaCard'
import Button from '../ui/Button'
import styles from './Steps.module.css'

export default function StepWalletRating({ walletId, selectedWallets, scores, onChange, onNext, onPrev }) {
  const wallet = WALLETS[walletId]
  const walletScores = scores[walletId] || {}

  // Check if all criteria's sub-questions are filled
  const isComplete = CRITERIA.every(c => {
    const s = walletScores[c.id]
    return s && Object.keys(s).length === c.questions.length && Object.values(s).every(v => v > 0)
  })

  // Calculate total and answered questions across all selected wallets
  const totalQuestionsPerWallet = CRITERIA.reduce((sum, c) => sum + c.questions.length, 0)
  const totalQuestions = (selectedWallets?.length || 1) * totalQuestionsPerWallet

  let answeredQuestions = 0
  if (selectedWallets) {
    selectedWallets.forEach(wId => {
      const wScore = scores[wId] || {}
      CRITERIA.forEach(c => {
        if (wScore[c.id]) {
          answeredQuestions += Object.keys(wScore[c.id]).filter(k => wScore[c.id][k] > 0).length
        }
      })
    })
  }

  // Scroll to top when wallet changes
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [walletId])

  // Refs untuk setiap CriteriaCard — untuk chain fokus antar-card
  const cardRefs = useRef([])

  /**
   * Saat pertanyaan terakhir di card[cardIdx] selesai dijawab,
   * fokus ke pertanyaan pertama card berikutnya.
   */
  const handleAdvanceFocus = (cardIdx) => {
    const nextCard = cardRefs.current[cardIdx + 1]
    if (nextCard) {
      nextCard.focusQuestion(0)
      // Scroll agar card berikutnya terlihat
      nextCard.focusQuestion(0)
    }
  }

  return (
    <div className={`page-enter ${styles.stepContainer}`}>
      <div className={styles.headerWithLogo}>
        <div
          className={styles.miniLogo}
          style={{ backgroundColor: wallet.bgColor }}
        >
          <img
            src={wallet.logo}
            alt={wallet.label}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          />
        </div>
        <div>
          <h2>Penilaian {wallet.label}</h2>
          <p className="text-muted">
            Berikan penilaian 1 (Sangat Buruk) hingga 5 (Sangat Baik) untuk setiap pernyataan.
          </p>
          <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', fontWeight: '500', color: 'var(--color-primary)' }}>
            Progres: {answeredQuestions} / {totalQuestions} pertanyaan telah dijawab
          </div>
        </div>
      </div>

      {/* Keyboard hint */}
      <div className={styles.keyboardHint}>
        <span className={styles.kbIcon}>⌨️</span>
        <span>
          Klik pada baris pertanyaan, lalu tekan&nbsp;
          {[1, 2, 3, 4, 5].map(n => (
            <kbd key={n} className={styles.kbd}>{n}</kbd>
          ))}
          &nbsp;untuk mengisi nilai langsung dari keyboard. Fokus otomatis berpindah ke pertanyaan berikutnya.
        </span>
      </div>

      <div className={styles.criteriaList}>
        {CRITERIA.map((criteria, cardIdx) => (
          <CriteriaCard
            key={criteria.id}
            ref={el => (cardRefs.current[cardIdx] = el)}
            criteria={criteria}
            walletName={wallet.label}
            value={walletScores[criteria.id]}
            onChange={(val) => onChange(walletId, criteria.id, val)}
            onAdvanceFocus={() => handleAdvanceFocus(cardIdx)}
          />
        ))}
      </div>

      <div className={styles.actionsBetween}>
        <Button onClick={onPrev} variant="secondary">Kembali</Button>
        <Button
          onClick={onNext}
          disabled={!isComplete}
        >
          Lanjut Berikutnya
        </Button>
      </div>
    </div>
  )
}
