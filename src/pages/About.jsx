// src/pages/About.jsx
import { motion } from 'framer-motion'
import { RESEARCHER } from '../constants/researcher'
import styles from './About.module.css'

export default function About() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  }

  const cardVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { ease: [0.19, 1, 0.22, 1], duration: 0.6 }
    }
  }

  return (
    <div className={`container ${styles.about}`}>
      <motion.div 
        className={styles.header}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-gradient">Metodologi &amp; Tentang</h1>
        <p>Penjelasan di balik perhitungan Sistem Pendukung Keputusan E-Wallet</p>
      </motion.div>

      <motion.div 
        className={styles.content}
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        {/* Method 1 */}
        <motion.section className="card card--elevated" variants={cardVariants}>
          <h2>Metode AHP (Analytical Hierarchy Process)</h2>
          <p>
            AHP digunakan untuk menentukan bobot kepentingan dari setiap kriteria 
            yang digunakan dalam penilaian. Dalam sistem ini, terdapat 9 kriteria 
            yang dibagi menjadi aspek Ekonomi dan Teknis.
          </p>
          <p>
            Berdasarkan hasil penelitian terhadap <strong>{RESEARCHER.respondents} responden</strong>, 
            ditetapkan bahwa semua kriteria memiliki tingkat kepentingan yang sama (Equal Weight), 
            sehingga bobot masing-masing kriteria adalah konstan sebesar <code>1/9 ≈ 0.1111</code>.
            Karena menggunakan bobot yang sama, nilai <em>Consistency Ratio (CR)</em> secara otomatis valid (&lt; 0.1).
          </p>
        </motion.section>

        {/* Method 2 */}
        <motion.section className="card card--elevated" variants={cardVariants}>
          <h2>Metode TOPSIS</h2>
          <p>
            TOPSIS (Technique for Order Preference by Similarity to Ideal Solution) 
            merupakan metode pengambilan keputusan multikriteria yang didasarkan pada konsep 
            bahwa alternatif yang dipilih harus memiliki jarak terdekat dengan Solusi Ideal Positif (A+) 
            dan jarak terjauh dari Solusi Ideal Negatif (A-).
          </p>
          <div className={styles.steps}>
            <h4>Langkah perhitungan TOPSIS dalam sistem ini:</h4>
            <ol>
              <li>Membangun Matriks Keputusan (berdasarkan input form Anda)</li>
              <li>Membangun Matriks Keputusan Ternormalisasi (R)</li>
              <li>Membangun Matriks Keputusan Ternormalisasi Berbobot (V) dengan bobot AHP</li>
              <li>Menentukan Solusi Ideal Positif (A+) dan Solusi Ideal Negatif (A-)</li>
              <li>Menghitung Jarak Euclidean dari setiap alternatif ke A+ (D+) dan ke A- (D-)</li>
              <li>Menghitung Nilai Preferensi (Ci) untuk setiap alternatif</li>
              <li>Menentukan Perangkingan berdasarkan nilai Ci tertinggi</li>
            </ol>
          </div>
        </motion.section>

        {/* Profiles */}
        <motion.section className="card" variants={cardVariants}>
          <h2>Profil Peneliti</h2>
          <div className={styles.profile}>
            <div>
              <h3>{RESEARCHER.name}</h3>
              <p className="text-muted">{RESEARCHER.institution} — {RESEARCHER.program}</p>
              <p className="text-muted">Tahun Akademik: {RESEARCHER.year}</p>
            </div>
            
            <div className={styles.supervisors}>
              <h4>Subjek Penelitian:</h4>
              <p><i>"{RESEARCHER.thesisTitle}"</i></p>
              <br/>
              <h4>Dosen Pembimbing:</h4>
              <ul>
                {RESEARCHER.supervisors.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
          </div>
        </motion.section>
      </motion.div>
    </div>
  )
}

