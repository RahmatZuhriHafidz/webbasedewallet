// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { motion, AnimatePresence } from 'framer-motion'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'
import Overlays from './components/layout/Overlays'

import Home from './pages/Home'

import Form from './pages/Form'
import Result from './pages/Result'
import About from './pages/About'
import BaselineStats from './pages/BaselineStats'
import RespondentData from './pages/RespondentData'

import Admin from './pages/Admin'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Overlays />

          <Navbar />
          <main style={{ flex: 1, position: 'relative' }}>
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/"       element={<PageWrapper><Home /></PageWrapper>} />
                <Route path="/form"   element={<PageWrapper><Form /></PageWrapper>} />
                <Route path="/result" element={<PageWrapper><Result /></PageWrapper>} />
                <Route path="/about"  element={<PageWrapper><About /></PageWrapper>} />
                <Route path="/statistik" element={<PageWrapper><BaselineStats /></PageWrapper>} />
                <Route path="/data-responden" element={<PageWrapper><RespondentData /></PageWrapper>} />
                <Route path="/admin"  element={<PageWrapper><Admin /></PageWrapper>} />
                <Route path="*"       element={<Navigate to="/" replace />} />
              </Routes>
            </AnimatePresence>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AppProvider>
  )
}

function PageWrapper({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3, ease: [0.19, 1, 0.22, 1] }}
    >
      {children}
    </motion.div>
  )
}

