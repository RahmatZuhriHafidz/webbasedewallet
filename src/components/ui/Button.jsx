// src/components/ui/Button.jsx
import styles from './Button.module.css'

export default function Button({ children, variant = 'primary', onClick, disabled, className = '', type = 'button' }) {
  return (
    <button
      type={type}
      className={`${styles.btn} ${styles[variant]} ${disabled ? styles.disabled : ''} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  )
}
