// src/components/form/StepReview.jsx
import { CRITERIA } from '../../constants/criteria'
import { WALLETS } from '../../constants/wallets'
import Button from '../ui/Button'
import styles from './Steps.module.css'

export default function StepReview({ selectedWallets, scores, onSubmit, onPrev }) {
  return (
    <div className={`page-enter ${styles.stepContainer}`}>
      <div className={styles.header}>
        <h2>Ringkasan Penilaian</h2>
        <p className="text-muted">
          Periksa kembali penilaian Anda untuk digabungkan dengan data 85 responden lain. 
          Nilai di bawah adalah rata-rata input Anda per kriteria.
        </p>
      </div>

      <div className={styles.reviewGrid}>
        {selectedWallets.map(wId => {
          const wallet = WALLETS[wId]
          const walletScores = scores[wId] || {}
          
          return (
            <div key={wId} className={styles.reviewCard}>
              <div className={styles.reviewCardHeader}>
                <div style={{ width: 24, height: 24, borderRadius: 6, background: wallet.bgColor, color: wallet.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 'bold' }}>
                  {wallet.label[0]}
                </div>
                {wallet.label}
              </div>
              <div className={styles.reviewScores}>
                {CRITERIA.map(c => {
                  const sObj = walletScores[c.id] || {}
                  const vals = Object.values(sObj)
                  const avg = vals.length > 0 ? vals.reduce((a,b)=>a+b, 0) / vals.length : 0

                  return (
                    <div key={c.id} className={styles.scoreItem}>
                      <span className={styles.scoreLabel}>{c.id} - {c.label}</span>
                      <span className={styles.scoreVal}>{avg.toFixed(2)} / 5</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      <div className={styles.actionsBetween}>
        <Button onClick={onPrev} variant="secondary">Kembali Edit</Button>
        <Button onClick={onSubmit}>Gabung & Hitung Peringkat</Button>
      </div>
    </div>
  )
}
