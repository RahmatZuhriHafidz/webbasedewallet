// src/pages/Home.jsx
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useApp } from '../context/AppContext'
import { WALLET_LIST } from '../constants/wallets'
import Button from '../components/ui/Button'
import styles from './Home.module.css'

export default function Home() {
  const navigate = useNavigate()
  const { dispatch } = useApp()

  const handleStart = () => {
    dispatch({ type: 'RESET' })
    navigate('/form')
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { ease: [0.19, 1, 0.22, 1], duration: 0.6 }
    }
  }

  return (
    <div className={styles.home}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className="container">
          <motion.div
            className={styles.heroContent}
            initial="hidden"
            animate="visible"
            variants={containerVariants}
          >
            <motion.div className={styles.badgeWrap} variants={itemVariants}>
              <span className="badge badge--primary">Metode AHP-TOPSIS</span>
            </motion.div>

            <motion.h1 className={styles.title} variants={itemVariants}>
              Sistem Pendukung Keputusan<br />
              <span className="text-gradient">Pemilihan E-Wallet</span>
            </motion.h1>

            <motion.p className={styles.subtitle} variants={itemVariants}>
              Temukan e-wallet terbaik yang paling sesuai dengan kebutuhan finansial
              dan teknis Anda. Dibangun berdasarkan riset preferensi 85 responden
              dengan metode ilmiah AHP (Analytical Hierarchy Process) dan TOPSIS.
            </motion.p>

            <motion.div className={styles.actions} variants={itemVariants} style={{ flexWrap: 'wrap', gap: '10px' }}>
              <Button onClick={handleStart} className={styles.mainBtn}>
                Mulai Analisis
              </Button>
              <Button onClick={() => navigate('/statistik')} variant="secondary">
                Lihat Data Baseline
              </Button>
              <Button onClick={() => navigate('/about')} variant="secondary">
                Metodologi
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Marquee Section */}
      <div className={styles.marqueeContainer}>
        <div className={styles.marqueeContent}>
          {[...Array(10)].map((_, i) => (
            <span key={i} className={styles.marqueeText}>
              GOPAY — DANA — OVO — SHOPEEPAY —
            </span>
          ))}
        </div>
      </div>

      {/* Wallets Showcase */}
      <section className={`section ${styles.showcase}`}>
        <div className="container">
          <p className="text-center text-muted" style={{ marginBottom: '2rem' }}>
            Bandingkan 4 e-wallet terpopuler di Indonesia
          </p>
          <motion.div
            className={styles.walletGrid}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={containerVariants}
          >
            {WALLET_LIST.map((wallet) => (
              <motion.div
                key={wallet.id}
                className={`${styles.walletCard} card card--elevated`}
                variants={itemVariants}
                whileHover={{ y: -5, borderColor: 'var(--color-primary)' }}
              >
                <div
                  className={styles.logoWrapper}
                  style={{ backgroundColor: wallet.bgColor }}
                >
                  {wallet.logo ? (
                    <img src={wallet.logo} alt={wallet.label} className={styles.logoImg} />
                  ) : (
                    <span style={{ color: wallet.color, fontWeight: 'bold' }}>
                      {wallet.label.substring(0, 1)}
                    </span>
                  )}
                </div>
                <h3>{wallet.label}</h3>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features/Methodology preview */}
      <section className={`section ${styles.features}`}>
        <div className="container">
          <motion.div
            className={styles.featGrid}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={containerVariants}
          >
            <motion.div className="card" variants={itemVariants}>
              <div className={styles.featIcon}>1</div>
              <h3>Pilih Alternatif</h3>
              <p>Pilih dompet digital yang ingin Anda nilai dari daftar yang tersedia.</p>
            </motion.div>
            <motion.div className="card" variants={itemVariants}>
              <div className={styles.featIcon}>2</div>
              <h3>Beri Penilaian</h3>
              <p>Nilai setiap e-wallet berdasarkan 9 kriteria yang mencakup aspek ekonomi dan teknis.</p>
            </motion.div>
            <motion.div className="card" variants={itemVariants}>
              <div className={styles.featIcon}>3</div>
              <h3>Dapatkan Hasil</h3>
              <p>Sistem akan memproses matriks dan memberikan rekomendasi serta ranking yang akurat.</p>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}

