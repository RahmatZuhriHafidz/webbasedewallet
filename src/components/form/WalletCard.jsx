// src/components/form/WalletCard.jsx
import styles from './WalletCard.module.css'

export default function WalletCard({ wallet, isSelected, onClick }) {
  return (
    <div 
      className={`${styles.card} ${isSelected ? styles.selected : ''}`}
      onClick={() => onClick(wallet.id)}
      role="checkbox"
      aria-checked={isSelected}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick(wallet.id)
        }
      }}
    >
      <div 
        className={styles.logoWrapper}
        style={{ backgroundColor: wallet.bgColor }}
      >
        <img src={wallet.logo} alt={wallet.label} className={styles.logoImg} />
      </div>
      <div className={styles.info}>
        <h3>{wallet.label}</h3>
      </div>
      <div className={styles.checkbox}>
        {isSelected && <div className={styles.checkMark}>✓</div>}
      </div>
    </div>
  )
}
