// src/components/layout/Navbar.jsx
import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'
import styles from './Navbar.module.css'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const navigate = useNavigate()
  const { dispatch } = useApp()

  const handleStart = () => {
    dispatch({ type: 'RESET' })
    navigate('/form')
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`${styles.navbar} ${scrolled ? styles.scrolled : ''}`}>
      <div className={styles.inner}>
        {/* Logo */}
        <NavLink to="/" className={styles.logo}>
          <img src="/logo.png" alt="SPK E-Wallet logo" className={styles.logoImg} />
          <span>SPK E-Wallet</span>
        </NavLink>

        {/* Navigation */}
        <nav className={styles.nav}>
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''}`
            }
          >
            Beranda
          </NavLink>
          <NavLink
            to="/statistik"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''}`
            }
          >
            Data Baseline
          </NavLink>
          <NavLink
            to="/data-responden"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''}`
            }
          >
            Data Responden
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.active : ''}`
            }
          >
            Panduan
          </NavLink>
          <button
            className={styles.ctaBtn}
            onClick={handleStart}
          >
            Mulai Analisis
          </button>
        </nav>
      </div>
    </header>
  )
}
