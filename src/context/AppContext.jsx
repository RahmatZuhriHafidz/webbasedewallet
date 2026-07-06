// src/context/AppContext.jsx
import { createContext, useContext, useReducer, useEffect } from 'react'
import { WALLET_IDS } from '../constants/wallets'
import { CRITERIA_IDS } from '../constants/criteria'

// ─── Initial State ───────────────────────────────────────────────────────────

const buildEmptyScores = () =>
  WALLET_IDS.reduce((acc, wid) => {
    acc[wid] = CRITERIA_IDS.reduce((a, cid) => { a[cid] = 0; return a }, {})
    return acc
  }, {})

const INITIAL_STATE = {
  // Step 0: pilihan e-wallet
  selectedWallets: [],

  // Step 1: identitas (email wajib, sisanya opsional)
  identity: {
    nama: '',
    email: '',
    jenisKelamin: '',
    usia: '',
    pekerjaan: '',
  },

  // Step 2–N: penilaian per e-wallet
  scores: buildEmptyScores(),

  // Hasil kalkulasi AHP-TOPSIS
  results: null,

  // UI
  currentStep: 0,
  isComplete: false,
}

// ─── Reducer ─────────────────────────────────────────────────────────────────

function reducer(state, action) {
  switch (action.type) {
    case 'SET_SELECTED_WALLETS':
      return { ...state, selectedWallets: action.payload }

    case 'TOGGLE_WALLET': {
      const { id } = action.payload
      const exists = state.selectedWallets.includes(id)
      const updated = exists
        ? state.selectedWallets.filter((w) => w !== id)
        : [...state.selectedWallets, id]
      return { ...state, selectedWallets: updated }
    }

    case 'SET_IDENTITY':
      return { ...state, identity: { ...state.identity, ...action.payload } }

    case 'SET_SCORE': {
      const { wallet, criterion, value } = action.payload
      return {
        ...state,
        scores: {
          ...state.scores,
          [wallet]: { ...state.scores[wallet], [criterion]: value },
        },
      }
    }

    case 'SET_RESULTS':
      return { ...state, results: action.payload, isComplete: true }

    case 'SET_STEP':
      return { ...state, currentStep: action.payload }

    case 'NEXT_STEP':
      return { ...state, currentStep: state.currentStep + 1 }

    case 'PREV_STEP':
      return { ...state, currentStep: Math.max(0, state.currentStep - 1) }

    case 'RESET':
      return { ...INITIAL_STATE, scores: buildEmptyScores() }

    case 'HYDRATE':
      return { ...INITIAL_STATE, ...action.payload, scores: action.payload.scores || buildEmptyScores() }

    default:
      return state
  }
}

// ─── Context ─────────────────────────────────────────────────────────────────

const AppContext = createContext(null)

const STORAGE_KEY = 'spk_ewallet_state'

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE, (init) => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        // Jangan restore results — paksa user hitung ulang jika refresh di result
        return { ...init, ...parsed, results: null, isComplete: false }
      }
    } catch {
      // ignore
    }
    return init
  })

  // Sinkron state ke localStorage (kecuali results — terlalu besar)
  useEffect(() => {
    const { results, ...rest } = state // eslint-disable-line
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rest))
  }, [state])

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  )
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
