// src/components/layout/Footer.jsx
import { NavLink } from 'react-router-dom'
import { RESEARCHER } from '../../constants/researcher'
import styles from './Footer.module.css'

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.brand}>
          <span className={styles.logo}>⚡ SPK E-Wallet</span>
          <p>Sistem Pendukung Keputusan Pemilihan E-Wallet menggunakan metode AHP &amp; TOPSIS.</p>
        </div>

        <div className={styles.links}>
          <NavLink to="/">Beranda</NavLink>
          <NavLink to="/form">Form Penilaian</NavLink>
          <NavLink to="/about">Panduan</NavLink>
        </div>

        <div className={styles.credit}>
          <p>Penelitian oleh <strong>{RESEARCHER.name}</strong></p>
          <p>{RESEARCHER.institution} · {RESEARCHER.year}</p>
        </div>
      </div>

      <div className={styles.bottom}>
        <p>© {new Date().getFullYear()} SPK E-Wallet — Metode AHP-TOPSIS</p>
      </div>
    </footer>
  )
}
