// src/components/form/StepWalletSelect.jsx
import { WALLET_LIST } from '../../constants/wallets'
import WalletCard from './WalletCard'
import Button from '../ui/Button'
import styles from './Steps.module.css'

export default function StepWalletSelect({ selected, onToggle, onNext, onPrev }) {
  const isValid = selected.length >= 1

  return (
    <div className={`page-enter ${styles.stepContainer}`}>
      <div className={styles.header}>
        <h2>Pilih E-Wallet</h2>
        <p className="text-muted">
          Pilih dompet digital yang menggunakan atau ingin Anda evaluasi (bisa 1 hingga 4).
        </p>
      </div>

      <div className={styles.walletGrid}>
        {WALLET_LIST.map((wallet) => (
          <WalletCard
            key={wallet.id}
            wallet={wallet}
            isSelected={selected.includes(wallet.id)}
            onClick={onToggle}
          />
        ))}
      </div>

      <div className={styles.actionsBetween}>
        <Button onClick={onPrev} variant="secondary">Kembali</Button>
        <Button 
          onClick={onNext} 
          disabled={!isValid}
          className={styles.nextBtn}
        >
          Lanjut ke Penilaian ({selected.length} dipilih)
        </Button>
      </div>
    </div>
  )
}
