// src/components/result/RankingCard.jsx
import { Trophy, Medal, Star } from 'lucide-react'
import { WALLETS } from '../../constants/wallets'
import Badge from '../ui/Badge'
import styles from './RankingCard.module.css'

export default function RankingCard({ rank, walletId, ci }) {
  const wallet = WALLETS[walletId]
  const isFirst = rank === 1

  return (
    <div className={`${styles.card} ${isFirst ? styles.first : ''}`}>
      <div className={styles.rankBadge}>
        {rank === 1 && <Trophy size={24} className={styles.iconGold} />}
        {rank === 2 && <Medal size={24} className={styles.iconSilver} />}
        {rank === 3 && <Medal size={24} className={styles.iconBronze} />}
        {rank === 4 && <Star size={24} className={styles.iconDim} />}
        <span className={styles.rankNum}>#{rank}</span>
      </div>

      <div className={styles.walletInfo}>
        <div 
          className={styles.logo}
          style={{ backgroundColor: wallet.bgColor, color: wallet.color }}
        >
          <img src={wallet.logo} alt={wallet.label} className={styles.logoImg} />
        </div>
        <h3 className={styles.name}>{wallet.label}</h3>
      </div>

      <div className={styles.scoreInfo}>
        <span className={styles.scoreLabel}>Nilai Preferensi (Ci)</span>
        <span className={styles.scoreVal}>{String(ci)}</span>
      </div>

      {isFirst && (
        <Badge variant="primary" className={styles.recommendBadge}>
          Rekomendasi Utama
        </Badge>
      )}
    </div>
  )
}
