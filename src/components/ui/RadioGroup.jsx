// src/components/ui/RadioGroup.jsx
import styles from './RadioGroup.module.css'

export default function RadioGroup({ name, options, value, onChange, className = '' }) {
  return (
    <div className={`${styles.radioGroup} ${className}`}>
      {options.map((opt) => (
        <label
          key={opt.value}
          className={`${styles.radioLabel} ${value === opt.value ? styles.selected : ''}`}
        >
          <input
            type="radio"
            name={name}
            value={opt.value}
            checked={value === opt.value}
            onChange={(e) => onChange(Number(e.target.value))}
            className={styles.radioInput}
          />
          <span className={styles.radioBox}>
          </span>
          <span className={styles.labelText}>
            {opt.label}
          </span>
        </label>
      ))}
    </div>
  )
}
