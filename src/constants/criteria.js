// src/constants/criteria.js

export const CRITERIA = [
  {
    id: 'E1',
    label: 'Struktur Biaya',
    desc: 'Penilaian terhadap biaya transfer, admin, dan top-up',
    category: 'Ekonomi',
    questions: [
      '{wallet} memudahkan Anda transfer atau top-up tanpa biaya',
      'Biaya transfer di {wallet} kurang dari Rp1.000/transaksi cukup sesuai',
      'Biaya transfer di {wallet} Rp1.000–2.500/transaksi sudah sesuai',
      'Biaya transfer di {wallet} lebih dari Rp2.500/transaksi masih wajar',
      'Biaya admin bulanan {wallet} sudah sesuai'
    ]
  },
  {
    id: 'E2',
    label: 'Insentif Finansial',
    desc: 'Penilaian terhadap cashback, reward, dan promo yang ditawarkan',
    category: 'Ekonomi',
    questions: [
      '{wallet} sering memberi promo cashback besar (lebih dari 5%)',
      'Promo cashback {wallet} sekitar 3–5% cukup sering dan menguntungkan',
      'Cashback {wallet} 1–3% tetap membuat Anda merasa diuntungkan',
      'Anda sering mendapatkan poin hadiah dari {wallet} saat transaksi',
      'Anda tetap puas jika {wallet} tidak memberikan promo atau insentif'
    ]
  },
  {
    id: 'E3',
    label: 'Biaya Tambahan',
    desc: 'Penilaian terhadap biaya tersembunyi dan biaya penarikan tunai',
    category: 'Ekonomi',
    questions: [
      '{wallet} tidak pernah menambah biaya tak terduga saat transaksi',
      'Biaya tarik tunai dari {wallet} masuk akal',
      'Biaya tambahan karena akun {wallet} tidak aktif masih wajar',
      'Biaya ganti kartu atau PIN {wallet} masih wajar',
      'Biaya lain yang tiba-tiba muncul dari {wallet} masih wajar'
    ]
  },
  {
    id: 'T1',
    label: 'Keamanan Data',
    desc: 'Penilaian terhadap fitur 2FA, enkripsi data, dan standar PCI DSS',
    category: 'Teknis',
    questions: [
      '{wallet} melindungi akun dengan fitur keamanan (OTP/verifikasi 2 langkah)',
      'Transaksi di {wallet} aman dan data Anda terlindungi',
      '{wallet} sudah mengikuti standar keamanan yang berlaku',
      '{wallet} menangani kebocoran data dengan baik (jika pernah terjadi)'
    ]
  },
  {
    id: 'T2',
    label: 'Kemudahan Pengguna',
    desc: 'Penilaian terhadap UI/UX dan kemudahan alur pendaftaran',
    category: 'Teknis',
    questions: [
      'Tampilan aplikasi {wallet} sangat mudah dipahami',
      'Fitur-fitur di {wallet} gampang ditemukan atau digunakan',
      'Proses daftar {wallet} mudah dan cepat',
      'Menu atau fitur di {wallet} tidak membingungkan',
      'Aplikasi {wallet} jarang bermasalah atau error'
    ]
  },
  {
    id: 'T3',
    label: 'Jangkauan Merchant',
    desc: 'Penilaian terhadap jumlah dan ketersediaan merchant yang dapat menerima pembayaran',
    category: 'Teknis',
    questions: [
      '{wallet} bisa dipakai di banyak toko/restoran (lebih dari 10 tempat)',
      'Mudah menemukan merchant yang menerima {wallet}',
      '{wallet} tidak hanya diterima di sedikit tempat',
      'Tidak kesulitan karena {wallet} hanya diterima di sangat sedikit toko'
    ]
  },
  {
    id: 'T4',
    label: 'Kecepatan Transaksi',
    desc: 'Penilaian terhadap efisiensi dan kecepatan waktu proses transaksi',
    category: 'Teknis',
    questions: [
      'Pembayaran dengan {wallet} terasa sangat cepat (kurang dari 3 detik)',
      'Pembayaran {wallet} rata-rata 3–5 detik masih terasa cukup cepat',
      'Transaksi {wallet} 5–10 detik masih bisa diterima',
      'Transaksi {wallet} 10–30 detik masih wajar',
      'Transaksi {wallet} lebih dari 30 detik jarang terjadi'
    ]
  },
  {
    id: 'T5',
    label: 'Layanan Pelanggan',
    desc: 'Penilaian terhadap responsivitas dan kualitas layanan customer service',
    category: 'Teknis',
    questions: [
      '{wallet} punya layanan pelanggan live chat yang bisa dihubungi kapan saja',
      '{wallet} merespon masalah dengan cepat (< 5 menit)',
      'Respon {wallet} 5–30 menit masih bisa dimaklumi',
      '{wallet} bisa dihubungi via email/telepon dan cukup membantu',
      'Tidak kesulitan menghubungi pihak {wallet} saat butuh bantuan'
    ]
  },
  {
    id: 'T6',
    label: 'Fitur Tambahan',
    desc: 'Penilaian terhadap fitur tagihan, investasi, dan asuransi terintegrasi',
    category: 'Teknis',
    questions: [
      'Fitur investasi atau asuransi di {wallet} bermanfaat',
      'Fitur investasi (tanpa asuransi) di {wallet} cukup berguna',
      'Membayar tagihan (listrik, air, telepon) lewat {wallet} terasa praktis',
      '{wallet} mudah untuk top-up saldo dan transfer ke teman atau bank',
      '{wallet} tetap bermanfaat walau hanya untuk pembayaran biasa'
    ]
  },
]

export const CRITERIA_IDS = CRITERIA.map((c) => c.id)

// Bobot AHP — Equal Weight dari 85 responden
export const AHP_WEIGHT = 1 / 9 // ≈ 0.1111

export const SCALE_LABELS = {
  1: 'Sangat Buruk',
  2: 'Buruk',
  3: 'Cukup',
  4: 'Baik',
  5: 'Sangat Baik',
}
