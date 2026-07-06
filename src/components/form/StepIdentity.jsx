// src/components/form/StepIdentity.jsx
import { useState } from 'react'
import Button from '../ui/Button'
import styles from './Steps.module.css'

export default function StepIdentity({ identity, onChange, onNext, onPrev }) {
  const [emailError, setEmailError] = useState('')

  const handleChange = (e) => {
    onChange({ [e.target.name]: e.target.value })
    if (e.target.name === 'email') setEmailError('')
  }

  const validateEmail = (val) => {
    if (!val) return 'Email wajib diisi'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) return 'Format email tidak valid'
    return ''
  }

  const handleNext = () => {
    const err = validateEmail(identity.email)
    if (err) { setEmailError(err); return }
    onNext()
  }

  return (
    <div className={`page-enter ${styles.stepContainer}`}>
      <div className={styles.header}>
        <h2>Identitas Responden</h2>
        <p className="text-muted">
          Data ini digunakan untuk keperluan riset. Email diperlukan untuk memastikan setiap responden hanya mengisi satu kali.
        </p>
      </div>

      {/* Email — WAJIB */}
      <div className={styles.formGroup}>
        <label>
          Email <span style={{ color: 'var(--color-primary)', fontWeight: 700 }}>*</span>
        </label>
        <input
          id="identity-email"
          type="email"
          name="email"
          value={identity.email}
          onChange={handleChange}
          placeholder="contoh@email.com"
          className={styles.input}
          style={{ borderColor: emailError ? 'var(--color-error, #ef4444)' : undefined }}
        />
        {emailError && (
          <span style={{ color: 'var(--color-error, #ef4444)', fontSize: '0.82rem', marginTop: '4px', display: 'block' }}>
            {emailError}
          </span>
        )}
      </div>

      {/* Nama */}
      <div className={styles.formGroup}>
        <label>Nama Lengkap <span className="text-muted" style={{ fontSize: '0.8rem' }}>(opsional)</span></label>
        <input
          id="identity-nama"
          type="text"
          name="nama"
          value={identity.nama}
          onChange={handleChange}
          placeholder="Masukkan nama Anda"
          className={styles.input}
        />
      </div>

      {/* Jenis Kelamin */}
      <div className={styles.formGroup}>
        <label>Jenis Kelamin <span className="text-muted" style={{ fontSize: '0.8rem' }}>(opsional)</span></label>
        <select
          id="identity-jenis-kelamin"
          name="jenisKelamin"
          value={identity.jenisKelamin}
          onChange={handleChange}
          className={styles.input}
        >
          <option value="">Pilih Jenis Kelamin</option>
          <option value="Pria">Pria</option>
          <option value="Wanita">Wanita</option>
        </select>
      </div>

      <div className={styles.row}>
        <div className={styles.formGroup}>
          <label>Usia <span className="text-muted" style={{ fontSize: '0.8rem' }}>(opsional)</span></label>
          <input
            id="identity-usia"
            type="number"
            name="usia"
            value={identity.usia}
            onChange={handleChange}
            placeholder="Contoh: 21"
            className={styles.input}
          />
        </div>
        <div className={styles.formGroup}>
          <label>Pekerjaan / Status <span className="text-muted" style={{ fontSize: '0.8rem' }}>(opsional)</span></label>
          <input
            id="identity-pekerjaan"
            type="text"
            name="pekerjaan"
            value={identity.pekerjaan}
            onChange={handleChange}
            placeholder="Contoh: Mahasiswa"
            className={styles.input}
          />
        </div>
      </div>

      <div className={styles.actionsBetween}>
        <Button onClick={onPrev} variant="secondary">Halaman Utama</Button>
        <Button id="identity-next-btn" onClick={handleNext}>Lanjut Pilih E-Wallet</Button>
      </div>
    </div>
  )
}
