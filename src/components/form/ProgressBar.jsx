// src/components/form/ProgressBar.jsx
import styles from './ProgressBar.module.css'

export default function ProgressBar({ currentStep, totalSteps }) {
  // Calculate percentage (Step 0 is 0%, Step N is 100%)
  const percentage = Math.round((currentStep / totalSteps) * 100)

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <span className={styles.label}>Progress</span>
        <span className={styles.percentage}>{percentage}%</span>
      </div>
      <div className={styles.track}>
        <div 
          className={styles.fill} 
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
