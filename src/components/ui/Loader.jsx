// src/components/ui/Loader.jsx
import { motion } from 'framer-motion'

export default function Loader({ message = 'MENGAMBIL DATA...' }) {
  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      background: 'rgba(5, 5, 5, 0.9)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10000,
    }}>
      <div style={{ position: 'relative', width: '80px', height: '80px', marginBottom: '1.5rem' }}>
        {/* Outer Ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          style={{
            width: '100%',
            height: '100%',
            border: '4px solid var(--color-border)',
            borderTopColor: 'var(--color-primary)',
            borderRadius: '0px', // Brutalist = square!
          }}
        />
        {/* Inner Glitch Square */}
        <motion.div
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, -90, -180],
            opacity: [0.5, 1, 0.5]
          }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            top: '25%',
            left: '25%',
            width: '50%',
            height: '50%',
            background: 'var(--color-primary)',
          }}
        />
      </div>
      
      <motion.div
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ repeat: Infinity, duration: 1.5 }}
        style={{
          fontFamily: 'var(--font-mono)',
          color: 'var(--color-primary)',
          fontSize: '0.9rem',
          fontWeight: 'bold',
          letterSpacing: '0.2em',
          textAlign: 'center',
          textTransform: 'uppercase'
        }}
      >
        {message}
      </motion.div>
      <div style={{ 
        marginTop: '0.5rem', 
        fontSize: '0.7rem', 
        color: 'var(--color-text-muted)', 
        fontFamily: 'var(--font-mono)' 
      }}>
        SISTEM SEDANG BEKERJA...
      </div>
    </div>
  )
}
