// src/components/ui/StatTooltip.jsx
import { useState, useRef, useEffect } from 'react'

/**
 * StatTooltip — wrap sebuah angka dengan tooltip yang muncul saat hover/klik
 * Props:
 *   children  : angka/teks yang ditampilkan
 *   title     : judul tooltip (opsional)
 *   lines     : array string | array { label, value } — isi penjelasan
 *   highlight : warna aksen tooltip ('primary' | 'green' | 'red' | 'orange')
 */
export default function StatTooltip({ children, title, lines = [], highlight = 'primary' }) {
  const [open, setOpen] = useState(false)
  const [pos, setPos] = useState('top') // 'top' | 'bottom'
  const wrapRef = useRef(null)
  const tooltipRef = useRef(null)

  // Tutup tooltip jika klik di luar
  useEffect(() => {
    if (!open) return
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  // Hitung posisi tooltip agar tidak keluar viewport
  useEffect(() => {
    if (!open || !wrapRef.current) return
    const rect = wrapRef.current.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom
    setPos(spaceBelow < 200 ? 'bottom' : 'top')
  }, [open])

  const accentColor = {
    primary: 'var(--color-primary)',
    green:   '#22c55e',
    red:     '#ef4444',
    orange:  '#f97316',
  }[highlight] || 'var(--color-primary)'

  return (
    <span
      ref={wrapRef}
      style={{ position: 'relative', display: 'inline-block' }}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onClick={() => setOpen((v) => !v)}
    >
      {/* Angka yang di-wrap — diberi garis bawah dotted sebagai petunjuk visual */}
      <span style={{
        cursor: 'help',
        borderBottom: `2px dotted ${accentColor}`,
        color: 'inherit',
        fontFamily: 'inherit',
        transition: 'color 0.15s',
      }}>
        {children}
      </span>

      {/* Tooltip box */}
      {open && (
        <span
          ref={tooltipRef}
          style={{
            position: 'absolute',
            [pos === 'top' ? 'bottom' : 'top']: 'calc(100% + 8px)',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 9999,
            minWidth: '220px',
            maxWidth: '320px',
            background: 'var(--color-surface, #1e1e2e)',
            border: `1px solid ${accentColor}`,
            borderRadius: '10px',
            boxShadow: `0 8px 32px rgba(0,0,0,0.4), 0 0 0 1px ${accentColor}22`,
            padding: '12px 14px',
            textAlign: 'left',
            pointerEvents: 'none',
            userSelect: 'none',
            animation: 'tooltipFadeIn 0.15s ease',
          }}
        >
          {/* Arrow */}
          <span style={{
            position: 'absolute',
            [pos === 'top' ? 'bottom' : 'top']: '-7px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: 0,
            height: 0,
            borderLeft: '7px solid transparent',
            borderRight: '7px solid transparent',
            [pos === 'top'
              ? 'borderTop'
              : 'borderBottom']: `7px solid ${accentColor}`,
          }} />

          {/* Title */}
          {title && (
            <span style={{
              display: 'block',
              fontWeight: 700,
              fontSize: '0.78rem',
              color: accentColor,
              marginBottom: '6px',
              letterSpacing: '0.03em',
              textTransform: 'uppercase',
            }}>
              {title}
            </span>
          )}

          {/* Lines */}
          {lines.map((line, i) => {
            if (typeof line === 'string') {
              return (
                <span key={i} style={{
                  display: 'block',
                  fontSize: '0.82rem',
                  color: 'var(--color-text-muted, #aaa)',
                  lineHeight: 1.5,
                  marginBottom: '2px',
                }}>
                  {line}
                </span>
              )
            }
            // Objek { label, value }
            return (
              <span key={i} style={{
                display: 'flex',
                justifyContent: 'space-between',
                gap: '8px',
                fontSize: '0.82rem',
                lineHeight: 1.6,
                marginBottom: '2px',
              }}>
                <span style={{ color: 'var(--color-text-muted, #aaa)' }}>{line.label}</span>
                <span style={{
                  fontFamily: 'var(--font-mono, monospace)',
                  color: 'var(--color-text, #fff)',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                }}>
                  {line.value}
                </span>
              </span>
            )
          })}
        </span>
      )}

      <style>{`
        @keyframes tooltipFadeIn {
          from { opacity: 0; transform: translateX(-50%) translateY(4px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
      `}</style>
    </span>
  )
}
