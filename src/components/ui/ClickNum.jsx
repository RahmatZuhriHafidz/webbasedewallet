// src/components/ui/ClickNum.jsx
import { useState } from 'react'
import CalcModal from './CalcModal'

/**
 * ClickNum — angka yang bisa diklik untuk membuka modal perhitungan
 * Props:
 *   children : angka/teks yang ditampilkan
 *   title    : judul modal
 *   sections : isi modal (lihat CalcModal)
 *   accent   : 'primary' | 'green' | 'red' | 'orange'
 *   mono     : boolean — pakai font monospace
 */
export default function ClickNum({ children, title, sections = [], accent = 'primary', mono = true }) {
  const [open, setOpen] = useState(false)

  const accentColor = {
    primary: 'var(--color-primary)',
    green:   '#22c55e',
    red:     '#ef4444',
    orange:  '#f97316',
  }[accent] || 'var(--color-primary)'

  return (
    <>
      <span
        role="button"
        tabIndex={0}
        title="Klik untuk lihat detail perhitungan"
        onClick={() => setOpen(true)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setOpen(true) }}
        style={{
          cursor: 'pointer',
          display: 'inline-block',
          fontFamily: mono ? 'var(--font-mono, monospace)' : 'inherit',
          borderBottom: `2px dotted ${accentColor}`,
          paddingBottom: '0px',
          transition: 'color 0.15s, background 0.1s',
          borderRadius: '2px',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.color = accentColor
          e.currentTarget.style.background = `${accentColor}18`
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.color = ''
          e.currentTarget.style.background = ''
        }}
      >
        {children}
      </span>

      <CalcModal
        open={open}
        onClose={() => setOpen(false)}
        title={title}
        sections={sections}
        accent={accent}
      />
    </>
  )
}
