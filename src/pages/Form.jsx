// src/pages/Form.jsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '../context/AppContext'
import { runCalculation } from '../engine'
import { checkEmailExists, saveResponse } from '../lib/surveyService'

import ProgressBar from '../components/form/ProgressBar'
import StepWalletSelect from '../components/form/StepWalletSelect'
import StepIdentity from '../components/form/StepIdentity'
import StepWalletRating from '../components/form/StepWalletRating'
import StepReview from '../components/form/StepReview'
import ConfirmModal from '../components/ui/ConfirmModal'
import Loader from '../components/ui/Loader'

export default function Form() {
  const { state, dispatch } = useApp()
  const navigate = useNavigate()

  const { selectedWallets, currentStep, identity, scores } = state

  const totalSteps = 2 + selectedWallets.length

  // State untuk loading overlay
  const [loading, setLoading] = useState({ active: false, message: '' })

  // State untuk modal konfirmasi duplikat email
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    loading: false,
  })

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [currentStep])

  const nextStep = () => dispatch({ type: 'NEXT_STEP' })
  const prevStep = () => dispatch({ type: 'PREV_STEP' })

  // ─── Proses Identity Next: cek email dini
  const handleIdentityNext = async () => {
    setLoading({ active: true, message: 'MEMERIKSA EMAIL...' })
    try {
      const existing = await checkEmailExists(identity.email)
      setLoading({ active: false, message: '' })

      if (existing) {
        setConfirmModal({ open: true, loading: false })
      } else {
        nextStep()
      }
    } catch (e) {
      setLoading({ active: false, message: '' })
      console.error('Email check error:', e)
      alert('Terjadi kesalahan saat mengecek email. Silakan coba lagi.')
    }
  }

  // ─── Submit (Tanpa cek email lagi)
  const handleSubmit = async () => {
    try {
      await doSaveAndCalculate()
    } catch (e) {
      setLoading({ active: false, message: '' })
      console.error('Submit error:', e)
      alert('Terjadi kesalahan saat menyimpan data. Silakan coba lagi.')
    }
  }

  // ─── Dipanggil setelah konfirmasi update (dari modal)
  const handleConfirmUpdate = () => {
    setConfirmModal({ open: false, loading: false })
    nextStep()
  }

  const doSaveAndCalculate = async () => {
    // Simpan ke Supabase
    setLoading({ active: true, message: 'MENYIMPAN JAWABAN...' })
    try {
      await saveResponse(identity, selectedWallets, scores)

      // Kalkulasi AHP-TOPSIS lokal
      const results = runCalculation(scores, selectedWallets)
      dispatch({ type: 'SET_RESULTS', payload: results })

      setConfirmModal({ open: false, loading: false })
      setLoading({ active: false, message: '' })
      navigate('/result')
    } catch (e) {
      setLoading({ active: false, message: '' })
      throw e
    }
  }

  const getStepContent = () => {
    if (currentStep === 0) {
      return (
        <motion.div
          key="stepIdentity"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.4, ease: [0.19, 1, 0.22, 1] }}
        >
          <StepIdentity
            identity={identity}
            onChange={(data) => dispatch({ type: 'SET_IDENTITY', payload: data })}
            onNext={handleIdentityNext}
            onPrev={() => navigate('/')}
          />
        </motion.div>
      )
    } else if (currentStep === 1) {
      return (
        <motion.div
          key="stepWalletSelect"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.4, ease: [0.19, 1, 0.22, 1] }}
        >
          <StepWalletSelect
            selected={selectedWallets}
            onToggle={(id) => dispatch({ type: 'TOGGLE_WALLET', payload: { id } })}
            onNext={nextStep}
            onPrev={prevStep}
          />
        </motion.div>
      )
    } else if (currentStep <= 1 + selectedWallets.length) {
      const idx = currentStep - 2
      const walletId = selectedWallets[idx]
      return (
        <motion.div
          key={`step-wallet-${walletId}`}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.4, ease: [0.19, 1, 0.22, 1] }}
        >
          <StepWalletRating
            walletId={walletId}
            selectedWallets={selectedWallets}
            scores={scores}
            onChange={(wallet, criterion, value) =>
              dispatch({ type: 'SET_SCORE', payload: { wallet, criterion, value } })
            }
            onNext={nextStep}
            onPrev={prevStep}
          />
        </motion.div>
      )
    }
 else {
      return (
        <motion.div
          key="stepReview"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.4, ease: [0.19, 1, 0.22, 1] }}
        >
          <StepReview
            selectedWallets={selectedWallets}
            scores={scores}
            onSubmit={handleSubmit}
            onPrev={prevStep}
          />
        </motion.div>
      )
    }
  }

  return (
    <div className="section container" style={{ overflow: 'hidden' }}>
      {loading.active && <Loader message={loading.message} />}
      {currentStep >= 0 && (
        <ProgressBar currentStep={currentStep} totalSteps={totalSteps} />
      )}
      <AnimatePresence mode="wait">
        {getStepContent()}
      </AnimatePresence>

      {/* Modal konfirmasi email duplikat */}
      <ConfirmModal
        isOpen={confirmModal.open}
        loading={confirmModal.loading}
        title="Email Sudah Terdaftar"
        message={`Email ${identity.email} sudah pernah mengisi survey ini. Apakah Anda ingin memperbarui jawaban Anda? Data lama akan digantikan.`}
        confirmText="Ya, Perbarui Jawaban"
        cancelText="Batal"
        onConfirm={handleConfirmUpdate}
        onCancel={() => setConfirmModal({ open: false, loading: false })}
      />
    </div>
  )
}
