# PDO — Sistem Pendukung Keputusan Pemilihan E-Wallet
## Metode AHP-TOPSIS | Vite + React

> **Versi**    : 1.0  
> **Tanggal**  : 2026-04-10  
> **Peneliti** : Rahmat Zuhri Hafidz  
> **Status**   : Disetujui — Siap Implementasi

---

## 1. Understanding Summary

| # | Poin |
|---|---|
| 1 | **Apa** : Web app SPK rekomendasi e-wallet, 6 halaman, berbasis AHP-TOPSIS |
| 2 | **Mengapa** : Output skripsi — bantu user memilih e-wallet terbaik secara personal & ilmiah |
| 3 | **Siapa** : Mahasiswa/masyarakat umum, tidak perlu login |
| 4 | **Stack** : Vite + React (SPA), semua logika di client-side, arsitektur siap dikembangkan ke backend |
| 5 | **Alur** : Pilih 2–4 e-wallet → Isi identitas (opsional) → Nilai per e-wallet → Hasil + PDF |
| 6 | **Bobot AHP** : Fixed `w = 1/9 ≈ 0.1111` untuk semua 9 kriteria (dari 85 responden) |
| 7 | **Non-goal** : Tidak ada backend / auth / database di fase ini |

---

## 2. Asumsi Terdokumentasi

| ID  | Asumsi |
|-----|--------|
| A1  | Data 85 responden hanya jadi referensi bobot AHP — tidak dipakai saat runtime |
| A2  | State aplikasi disimpan di React state + localStorage (tidak ada server) |
| A3  | PDF export menggunakan `jsPDF` + `html2canvas` (client-side) |
| A4  | Visualisasi menggunakan **Recharts** (Bar Chart + Radar Chart) |
| A5  | Minimal 2 e-wallet dipilih — tombol lanjut di-disable jika < 2 |
| A6  | Input skala 1–5 menggunakan **radio button** (5 pilihan per pertanyaan) |
| A7  | Identitas user (nama, usia, dll.) bersifat **opsional** — bisa dilewati |
| A8  | Aplikasi tidak memerlukan autentikasi — akses publik langsung |
| A9  | Ranking referensi dari penelitian: DANA (1) → GoPay (2) → ShopeePay (3) → OVO (4) |

---

## 3. PRD — Product Requirements Document

### 3.1 Halaman & Fitur Utama

#### Halaman 1 — Beranda (Home) `/`
- Hero section: Judul + tagline SPK
- Logo 4 e-wallet: GoPay, ShopeePay, DANA, OVO (ditampilkan visual)
- CTA button **"Mulai Analisis"** → navigasi ke `/form`
- Penjelasan singkat sistem (1–2 paragraf)
- Animasi ringan: logo e-wallet floating / fade-in

---

#### Halaman 2 — Form Input Penilaian `/form`

Form multi-step dengan struktur berikut:

| Step | Nama | Isi |
|------|------|-----|
| 0 | Pilih E-Wallet | Checkbox card (logo + nama); validasi min 2 |
| 1 | Identitas Pengguna | Nama, Jenis Kelamin, Usia, Pekerjaan — semua opsional |
| 2…N | Penilaian per E-Wallet | 9 kriteria × radio button 1–5 per e-wallet yang dipilih |
| N+1 | Review & Submit | Ringkasan semua input + tombol "Hitung Rekomendasi" |

**9 Kriteria (sama untuk setiap e-wallet):**

| Kode | Nama Kriteria | Deskripsi Singkat | Kategori |
|------|---------------|-------------------|----------|
| E1 | Struktur Biaya | Biaya transfer, admin, top-up | Ekonomi |
| E2 | Insentif Finansial | Cashback, reward, promo | Ekonomi |
| E3 | Biaya Tambahan | Biaya tersembunyi, penarikan tunai | Ekonomi |
| T1 | Keamanan Data | 2FA, enkripsi, PCI DSS | Teknis |
| T2 | Kemudahan Pengguna | UI/UX, alur pendaftaran | Teknis |
| T3 | Jangkauan Merchant | Jumlah merchant partner | Teknis |
| T4 | Kecepatan Transaksi | Efisiensi waktu proses | Teknis |
| T5 | Layanan Pelanggan | Responsivitas CS | Teknis |
| T6 | Fitur Tambahan | Tagihan, investasi, asuransi | Teknis |

> Skala input: `1 = Sangat Buruk` · `2 = Buruk` · `3 = Cukup` · `4 = Baik` · `5 = Sangat Baik`

---

#### Halaman 3 & 4 — Modul AHP & TOPSIS (Background)
> Tidak ada halaman terpisah. Diproses otomatis saat user klik "Hitung Rekomendasi".  
> Lihat **Bagian 5** untuk detail logika kalkulasi.

---

#### Halaman 5 — Hasil & Rekomendasi `/result`
- **Ranking card** : Badge Rank 1–4 + nama e-wallet + nilai Ci
- **Bar Chart** : Nilai Ci per e-wallet (Recharts `BarChart`)
- **Radar Chart** : Perbandingan 9 kriteria antar e-wallet (Recharts `RadarChart`)
- **Tabel Detail** : Kolom D⁺, D⁻, Ci, Ranking per alternatif
- **Tombol "Lihat Transparansi Perhitungan"** : Modal detail langkah AHP-TOPSIS
- **Tombol "Export PDF"** : Download ringkasan hasil
- **Tombol "Ulangi Penilaian"** : Reset state, kembali ke `/form`

---

#### Halaman 6 — Panduan & Tentang `/about`
- Penjelasan metode AHP (konsep bobot kriteria)
- Penjelasan metode TOPSIS (konsep solusi ideal)
- Cara menggunakan sistem (langkah-langkah)
- **Profil Peneliti** : Nama, institusi, tahun penelitian
- Referensi / daftar pustaka (opsional)

---

## 4. Desain Data & State Management

### 4.1 Struktur State Global (AppContext)

```js
// src/context/AppContext.jsx
{
  // Step 0: Pilihan e-wallet
  selectedWallets: ["gopay", "dana"],   // min 2, max 4

  // Step 1: Identitas (semua opsional)
  identity: {
    nama:          "",
    jenisKelamin:  "",   // "pria" | "wanita" | ""
    usia:          "",
    pekerjaan:     ""
  },

  // Step 2–N: Penilaian per e-wallet
  // scores[wallet][kriteria] = nilai 1–5 (0 = belum diisi)
  scores: {
    gopay:     { E1:0, E2:0, E3:0, T1:0, T2:0, T3:0, T4:0, T5:0, T6:0 },
    shopeepay: { E1:0, E2:0, E3:0, T1:0, T2:0, T3:0, T4:0, T5:0, T6:0 },
    dana:      { E1:0, E2:0, E3:0, T1:0, T2:0, T3:0, T4:0, T5:0, T6:0 },
    ovo:       { E1:0, E2:0, E3:0, T1:0, T2:0, T3:0, T4:0, T5:0, T6:0 }
  },

  // Hasil kalkulasi (diisi Engine setelah submit)
  results: {
    decisionMatrix:   {},   // X[i][j]  — skor mentah
    normalizedMatrix: {},   // R[i][j]  — setelah normalisasi
    weightedMatrix:   {},   // V[i][j]  — setelah dikalikan bobot
    idealPositive:    {},   // A+[j]
    idealNegative:    {},   // A−[j]
    distances: {
      // contoh: { gopay: { dPlus: 0.003, dMinus: 0.003, ci: 0.5002, rank: 2 } }
    },
    ranking: []             // array wallet terurut dari Ci tertinggi
  },

  // UI state
  currentStep:  0,
  isComplete:   false
}
```

### 4.2 Konstanta Data (Hardcoded)

```js
// src/constants/wallets.js
export const WALLETS = {
  gopay:     { id: "gopay",     label: "GoPay",     color: "#00AED6" },
  shopeepay: { id: "shopeepay", label: "ShopeePay", color: "#EE4D2D" },
  dana:      { id: "dana",      label: "DANA",      color: "#118EEA" },
  ovo:       { id: "ovo",       label: "OVO",       color: "#4C3494" }
}

// src/constants/criteria.js
export const CRITERIA = [
  { id:"E1", label:"Struktur Biaya",      desc:"Biaya transfer, admin, top-up",        category:"Ekonomi" },
  { id:"E2", label:"Insentif Finansial",  desc:"Cashback, reward, promo",              category:"Ekonomi" },
  { id:"E3", label:"Biaya Tambahan",      desc:"Biaya tersembunyi, penarikan tunai",   category:"Ekonomi" },
  { id:"T1", label:"Keamanan Data",       desc:"2FA, enkripsi, PCI DSS",               category:"Teknis"  },
  { id:"T2", label:"Kemudahan Pengguna",  desc:"UI/UX, alur pendaftaran",              category:"Teknis"  },
  { id:"T3", label:"Jangkauan Merchant",  desc:"Jumlah merchant partner",              category:"Teknis"  },
  { id:"T4", label:"Kecepatan Transaksi", desc:"Efisiensi waktu proses",               category:"Teknis"  },
  { id:"T5", label:"Layanan Pelanggan",   desc:"Responsivitas CS",                     category:"Teknis"  },
  { id:"T6", label:"Fitur Tambahan",      desc:"Tagihan, investasi, asuransi",         category:"Teknis"  }
]

// AHP Equal Weight (sudah final dari 85 responden)
export const AHP_WEIGHT = 1 / 9   // ≈ 0.1111
```

---

## 5. Logika Perhitungan AHP-TOPSIS

### 5.1 Input
```
X[i][j]  = scores[wallet_i][kriteria_j]   → nilai 1–5 dari user
wallets  = selectedWallets                → array e-wallet yang dipilih (min 2)
w        = 1/9                            → bobot AHP (konstan)
```

### 5.2 Langkah 1 — Matriks Keputusan
```
X[i][j] = nilai yang diinput user untuk wallet i pada kriteria j
```

### 5.3 Langkah 2 — Normalisasi (Matriks R)
```
denominator_j = √( Σᵢ X[i][j]² )
R[i][j]       = X[i][j] / denominator_j
```

### 5.4 Langkah 3 — Matriks Berbobot (V)
```
V[i][j] = R[i][j] × w     // w = 1/9 untuk semua j
```

### 5.5 Langkah 4 — Solusi Ideal
```
// Semua kriteria = benefit (nilai besar = lebih baik)
A⁺[j] = max( V[i][j] )   for all i   // Ideal Positif
A⁻[j] = min( V[i][j] )   for all i   // Ideal Negatif
```

### 5.6 Langkah 5 — Jarak Euclidean
```
D⁺[i] = √( Σⱼ ( V[i][j] − A⁺[j] )² )
D⁻[i] = √( Σⱼ ( V[i][j] − A⁻[j] )² )
```

### 5.7 Langkah 6 — Nilai Preferensi (Ci)
```
Ci[i] = D⁻[i] / ( D⁺[i] + D⁻[i] )
// Range: 0–1 · Semakin besar = semakin direkomendasikan
```

### 5.8 Langkah 7 — Ranking
```
Urutkan wallet berdasarkan Ci secara menurun
Rank 1 = Ci tertinggi (rekomendasi terbaik)
```

### 5.9 Referensi Hasil Penelitian (85 Responden)
| Alternatif | D⁺ | D⁻ | Ci | Rank |
|---|---|---|---|---|
| DANA | 0.000337 | 0.000923 | 0.7325 | **1** |
| GoPay | 0.003129 | 0.003132 | 0.5002 | **2** |
| ShopeePay | 0.002421 | 0.002312 | 0.4885 | **3** |
| OVO | 0.004262 | 0.003721 | 0.4661 | **4** |

> **Catatan**: Hasil di atas adalah dari data penelitian. Hasil user bisa berbeda sesuai input masing-masing.

---

## 6. Arsitektur Teknis

### 6.1 Tech Stack

| Layer | Teknologi | Keterangan |
|-------|-----------|------------|
| Build Tool | Vite | Fast HMR, ES modules |
| UI Framework | React 18+ | Hooks, Context API |
| Routing | React Router v6 | SPA navigation |
| State Global | React Context + useReducer | Cukup untuk skala ini |
| Styling | Vanilla CSS + CSS Variables | Tidak pakai framework CSS |
| Charts | Recharts | Native React, Bar + Radar |
| PDF Export | jsPDF + html2canvas | Client-side, no server |
| Icons | Lucide React | Ringan dan konsisten |
| Font | Google Fonts — Inter | Modern, readable |

### 6.2 Struktur Folder

```
e:\tugaskuliah\project\ewallet\
│
├── public/
│   ├── logos/
│   │   ├── gopay.png
│   │   ├── shopeepay.png
│   │   ├── dana.png
│   │   └── ovo.png
│   └── favicon.ico
│
├── src/
│   ├── main.jsx                        # Entry point React
│   ├── App.jsx                         # Router + Context Provider
│   ├── index.css                       # Global styles & CSS variables
│   │
│   ├── constants/
│   │   ├── wallets.js                  # Data 4 e-wallet
│   │   ├── criteria.js                 # Data 9 kriteria + AHP_WEIGHT
│   │   └── researcher.js               # Info peneliti (nama, institusi, dll)
│   │
│   ├── context/
│   │   └── AppContext.jsx              # Global state + reducer + actions
│   │
│   ├── engine/                         # LOGIKA KALKULASI — murni JS, tanpa UI
│   │   ├── topsis.js                   # Semua 7 langkah TOPSIS
│   │   ├── ahp.js                      # Bobot AHP (konstanta + helper)
│   │   └── index.js                    # runCalculation(scores, wallets) → results
│   │
│   ├── pages/
│   │   ├── Home.jsx                    # / — Landing page
│   │   ├── Form.jsx                    # /form — Multi-step form orchestrator
│   │   ├── Result.jsx                  # /result — Hasil & rekomendasi
│   │   └── About.jsx                   # /about — Panduan & profil peneliti
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.jsx
│   │   │   └── Footer.jsx
│   │   │
│   │   ├── form/
│   │   │   ├── StepWalletSelect.jsx    # Step 0: pilih e-wallet (min 2)
│   │   │   ├── StepIdentity.jsx        # Step 1: identitas pengguna (opsional)
│   │   │   ├── StepWalletRating.jsx    # Step 2–N: nilai 9 kriteria per e-wallet
│   │   │   ├── StepReview.jsx          # Step final: review + submit
│   │   │   ├── ProgressBar.jsx         # Indikator step saat ini
│   │   │   ├── CriteriaCard.jsx        # Card 1 kriteria + radio 1–5
│   │   │   └── WalletCard.jsx          # Checkbox card pilih e-wallet
│   │   │
│   │   ├── result/
│   │   │   ├── RankingCard.jsx         # Badge rank + nama + Ci
│   │   │   ├── BarChartCi.jsx          # Bar chart nilai Ci
│   │   │   ├── RadarChartCriteria.jsx  # Radar/spider chart per kriteria
│   │   │   ├── DetailTable.jsx         # Tabel D+, D-, Ci, Rank
│   │   │   ├── TransparencyModal.jsx   # Modal langkah-langkah AHP-TOPSIS
│   │   │   └── ExportPDF.jsx           # Logika + tombol export PDF
│   │   │
│   │   └── ui/
│   │       ├── Button.jsx
│   │       ├── Modal.jsx
│   │       ├── Badge.jsx
│   │       └── RadioGroup.jsx
│   │
│   └── hooks/
│       ├── useFormNavigation.js        # Logika navigasi antar step
│       └── useCalculation.js           # Trigger engine + simpan result
│
├── docs/                               # Dokumentasi penelitian (sudah ada)
├── image/                              # Aset gambar (sudah ada)
├── PDO.md                              # File ini
├── .gitignore
├── index.html
├── vite.config.js
└── package.json
```

### 6.3 Routing

```js
// src/App.jsx
<Routes>
  <Route path="/"       element={<Home />} />
  <Route path="/form"   element={<Form />} />
  <Route path="/result" element={<Result />} />
  <Route path="/about"  element={<About />} />
  <Route path="*"       element={<Navigate to="/" replace />} />
</Routes>
```

---

## 7. Alur Data (Data Flow)

```
[/] Home
  └─► klik "Mulai Analisis"

[/form] Step 0 — Pilih E-Wallet
  └─► user pilih min 2 dari: GoPay, ShopeePay, DANA, OVO
  └─► tombol "Lanjut" aktif jika ≥ 2 dipilih

[/form] Step 1 — Identitas (Opsional)
  └─► isi nama / jenis kelamin / usia / pekerjaan, ATAU klik "Lewati"

[/form] Step 2 — Nilai [E-Wallet Pertama]
  └─► isi radio 1–5 untuk 9 kriteria (E1–E3, T1–T6)

[/form] Step 3…N — Nilai [E-Wallet Ke-2, Ke-3, Ke-4]
  └─► sama seperti Step 2

[/form] Step Review — Konfirmasi
  └─► tampilkan ringkasan semua input
  └─► klik "Hitung Rekomendasi"

[Engine] runCalculation(scores, selectedWallets)
  ├─ buildDecisionMatrix()       → X[i][j]
  ├─ normalizeMatrix()           → R[i][j]
  ├─ applyWeights(w = 1/9)       → V[i][j]
  ├─ findIdealSolutions()        → A⁺[j], A⁻[j]
  ├─ calculateDistances()        → D⁺[i], D⁻[i]
  └─ calculateCi() + rank()      → Ci[i], ranking[]

  └─► simpan hasil ke AppContext
  └─► navigate("/result")

[/result] Halaman Hasil
  ├─ RankingCard (badge + Ci)
  ├─ BarChartCi
  ├─ RadarChartCriteria
  ├─ DetailTable (D+, D-, Ci, Rank)
  ├─ [Tombol] Lihat Transparansi → TransparencyModal
  ├─ [Tombol] Export PDF → jsPDF + html2canvas
  └─ [Tombol] Ulangi → reset state → /form
```

---

## 8. Non-Functional Requirements

| Aspek | Target | Catatan |
|-------|--------|---------|
| Performance | FCP < 2 detik | Vite build sudah dioptimalkan |
| Responsif | Min 375px (mobile) | CSS Flexbox + Grid |
| Accessibility | Keyboard navigable | Radio button + label terkoneksi |
| Browser Support | Chrome, Firefox, Edge, Safari modern | ES2020+ |
| Offline | Berjalan tanpa internet setelah load | Pure client-side |
| Data Persistence | localStorage saat navigasi | State tidak hilang jika refresh |
| Security | Tidak ada data dikirim ke server | Privacy by design |
| Maintainability | Konstanta terpisah dari logika | `constants/` folder |

---

## 9. Decision Log

| ID | Keputusan | Alternatif Dipertimbangkan | Alasan Dipilih |
|----|-----------|---------------------------|----------------|
| D1 | Vite + React | Pure HTML/JS · Next.js | React ideal untuk form multi-step & state kompleks; Vite lebih ringan dari Next.js untuk SPA |
| D2 | Hybrid architecture | Frontend-only · Full backend | Cukup frontend untuk fase riset; mudah dikembangkan ke backend nanti tanpa refactor besar |
| D3 | User pilih 2–4 wallet | Wajib 4 wallet | Lebih realistis; tidak semua user pernah pakai semua e-wallet |
| D4 | Form step per e-wallet | Per kriteria · Grid · Satu halaman panjang | Paling intuitif; progress mudah ditrack; konsisten dengan blueprint |
| D5 | Identitas opsional | Wajib · Tidak ada form identitas | Tidak blocking; user tetap bisa pakai sistem tanpa isi identitas |
| D6 | PDF export (jsPDF + html2canvas) | Share link · Screenshot · Tidak ada export | Output lebih profesional dan bisa disimpan permanen |
| D7 | Recharts | Chart.js · D3.js | Native React; tidak perlu manipulasi DOM manual seperti Chart.js |
| D8 | Bobot AHP fixed (w = 1/9) | Bobot dinamis dari input user | Sesuai metodologi penelitian; CR = 0 secara otomatis; konsisten dengan 85 responden |
| D9 | React Context + useReducer | Zustand · Redux | Cukup untuk skala ini; tidak perlu dependency eksternal tambahan |

---

## 10. Rencana Implementasi Bertahap

### Fase 1 — Fondasi (1–2 hari)
- [ ] Init project: `npx create-vite@latest . -- --template react`
- [ ] Install dependencies: `react-router-dom recharts jspdf html2canvas lucide-react`
- [ ] Setup routing di `App.jsx`
- [ ] Setup `AppContext.jsx` + reducer + initial state
- [ ] Buat `constants/` (wallets, criteria, researcher)
- [ ] Buat komponen UI dasar: Button, RadioGroup, Badge, Modal
- [ ] Tulis `index.css` — CSS variables, typography, layout reset

### Fase 2 — Engine Kalkulasi (1 hari)
- [ ] Implementasi `engine/ahp.js` (bobot konstan + helper)
- [ ] Implementasi `engine/topsis.js` (7 langkah)
- [ ] Implementasi `engine/index.js` (fungsi `runCalculation`)
- [ ] Validasi manual dengan data `docs/extracted_docx.txt`
- [ ] Target output: DANA=0.7325, GoPay=0.5002, ShopeePay=0.4885, OVO=0.4661

### Fase 3 — Form Multi-Step (2–3 hari)
- [ ] `StepWalletSelect.jsx` — checkbox card (logo + nama)
- [ ] `StepIdentity.jsx` — form opsional + tombol Lewati
- [ ] `StepWalletRating.jsx` — 9 kriteria × radio 1–5
- [ ] `StepReview.jsx` — ringkasan + tombol submit
- [ ] `ProgressBar.jsx` — indikator step
- [ ] Validasi: min 2 wallet, semua kriteria wajib terisi sebelum lanjut

### Fase 4 — Halaman Hasil (1–2 hari)
- [ ] `RankingCard.jsx` — badge Rank + nama + Ci
- [ ] `BarChartCi.jsx` — Recharts BarChart
- [ ] `RadarChartCriteria.jsx` — Recharts RadarChart
- [ ] `DetailTable.jsx` — tabel D⁺, D⁻, Ci, Rank
- [ ] `TransparencyModal.jsx` — modal langkah AHP-TOPSIS lengkap
- [ ] `ExportPDF.jsx` — jsPDF + html2canvas

### Fase 5 — Home & About (0.5–1 hari)
- [ ] `Home.jsx` — hero section, logo 4 e-wallet, CTA button, animasi
- [ ] `About.jsx` — penjelasan AHP-TOPSIS + profil peneliti

### Fase 6 — Polish & Testing (1 hari)
- [ ] Responsif mobile (min 375px)
- [ ] Animasi transisi antar step form
- [ ] Test di Chrome, Firefox, Edge
- [ ] Validasi hasil kalkulasi end-to-end
- [ ] Build production: `npm run build`

> **Estimasi total**: 6–9 hari kerja

---

## 11. Risiko & Mitigasi

| Risiko | Kemungkinan | Dampak | Mitigasi |
|--------|-------------|--------|----------|
| Logo e-wallet belum ada | Tinggi | Rendah | Gunakan warna brand sebagai placeholder sementara |
| html2canvas gagal render chart | Sedang | Sedang | Test early di Fase 4; fallback: hanya tabel di PDF |
| User bingung skala 1–5 | Sedang | Tinggi | Label teks di setiap opsi (Sangat Buruk … Sangat Baik) |
| Floating point error pada kalkulasi | Rendah | Tinggi | Validasi engine dengan data manual sebelum ke UI |
| State hilang saat refresh halaman | Sedang | Sedang | Sinkron state ke localStorage secara otomatis |

---

## 12. Dependencies (package.json)

```json
{
  "dependencies": {
    "react": "^18.x",
    "react-dom": "^18.x",
    "react-router-dom": "^6.x",
    "recharts": "^2.x",
    "jspdf": "^2.x",
    "html2canvas": "^1.x",
    "lucide-react": "^0.x"
  },
  "devDependencies": {
    "vite": "^5.x",
    "@vitejs/plugin-react": "^4.x"
  }
}
```

---

*Dokumen PDO ini dihasilkan melalui sesi brainstorming terstruktur.*  
*Siap untuk handoff ke fase implementasi.*
