// src/components/ui/CalcModal.jsx
import { useEffect } from 'react'
import { createPortal } from 'react-dom'

/**
 * CalcModal — modal perhitungan lengkap
 * Props:
 *   open     : boolean
 *   onClose  : fn
 *   title    : string
 *   sections : Array<{ heading, rows: Array<{ label, value, highlight? }> | string[] }>
 *   accent   : 'primary' | 'green' | 'red' | 'orange'
 */
export default function CalcModal({ open, onClose, title, sections = [], accent = 'primary' }) {
  // Tutup dengan Escape
  useEffect(() => {
    if (!open) return
    const handler = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    // Kunci scroll body
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handler)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  const accentColor = {
    primary: 'var(--color-primary)',
    green:   '#22c55e',
    red:     '#ef4444',
    orange:  '#f97316',
  }[accent] || 'var(--color-primary)'

  const modal = (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 99999,
        background: 'rgba(0,0,0,0.7)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1.5rem',
        animation: 'cmFadeIn 0.18s ease',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--color-surface, #1e1e2e)',
          border: `1.5px solid ${accentColor}`,
          borderRadius: '16px',
          boxShadow: `0 24px 80px rgba(0,0,0,0.6), 0 0 0 1px ${accentColor}33`,
          width: '100%',
          maxWidth: '560px',
          maxHeight: '85vh',
          overflowY: 'auto',
          animation: 'cmSlideUp 0.2s cubic-bezier(.19,1,.22,1)',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '1.2rem 1.4rem 1rem',
          borderBottom: `1px solid ${accentColor}44`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky',
          top: 0,
          background: 'var(--color-surface, #1e1e2e)',
          zIndex: 1,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{
              width: 8, height: 8, borderRadius: '50%',
              background: accentColor,
              boxShadow: `0 0 8px ${accentColor}`,
              flexShrink: 0,
            }} />
            <span style={{
              fontWeight: 700, fontSize: '0.95rem',
              color: accentColor,
              letterSpacing: '0.01em',
            }}>
              {title}
            </span>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: 'var(--color-text-muted, #aaa)',
              fontSize: '1.3rem', lineHeight: 1,
              padding: '2px 6px', borderRadius: '6px',
              transition: 'color 0.15s, background 0.15s',
            }}
            onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.background = '#ffffff18' }}
            onMouseLeave={e => { e.currentTarget.style.color = ''; e.currentTarget.style.background = '' }}
            title="Tutup (Esc)"
          >
            ✕
          </button>
        </div>

        {/* Body — sections */}
        <div style={{ padding: '1.2rem 1.4rem 1.4rem' }}>
          {sections.map((sec, si) => (
            <div key={si} style={{ marginBottom: si < sections.length - 1 ? '1.2rem' : 0 }}>
              {sec.heading && (
                <div style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: 'var(--color-text-muted, #888)',
                  marginBottom: '0.55rem',
                  display: 'flex', alignItems: 'center', gap: '8px',
                }}>
                  <span style={{
                    display: 'inline-block', width: '1.5rem', height: '1px',
                    background: `${accentColor}88`,
                  }} />
                  {sec.heading}
                  <span style={{
                    flex: 1, height: '1px',
                    background: `${accentColor}22`,
                  }} />
                </div>
              )}

              <div style={{
                background: '#ffffff08',
                borderRadius: '10px',
                border: '1px solid #ffffff10',
                overflow: 'hidden',
              }}>
                {(sec.rows || []).map((row, ri) => {
                  if (typeof row === 'string') {
                    return (
                      <div key={ri} style={{
                        padding: '8px 14px',
                        fontSize: '0.83rem',
                        color: 'var(--color-text-muted, #aaa)',
                        borderBottom: ri < sec.rows.length - 1 ? '1px solid #ffffff0a' : 'none',
                        lineHeight: 1.55,
                      }}>
                        {row}
                      </div>
                    )
                  }
                  // { label, value, highlight, isFinal, isFormula }
                  const isLast   = ri === sec.rows.length - 1
                  const rowColor = row.highlight === 'green'  ? '#22c55e'
                                 : row.highlight === 'red'    ? '#ef4444'
                                 : row.highlight === 'orange' ? '#f97316'
                                 : row.isFinal               ? accentColor
                                 : undefined

                  return (
                    <div key={ri} style={{
                      padding: '8px 14px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '12px',
                      borderBottom: !isLast ? '1px solid #ffffff0a' : 'none',
                      background: row.isFinal ? `${accentColor}12` : 'transparent',
                    }}>
                      <span style={{
                        fontSize: '0.83rem',
                        color: rowColor || 'var(--color-text-muted, #aaa)',
                        fontWeight: row.isFinal ? 600 : 400,
                        lineHeight: 1.5,
                        flexShrink: 0,
                      }}>
                        {row.isFormula
                          ? <em style={{ fontStyle: 'normal', opacity: 0.75 }}>{row.label}</em>
                          : row.label}
                      </span>
                      <span style={{
                        fontFamily: 'var(--font-mono, monospace)',
                        fontSize: '0.83rem',
                        color: rowColor || 'var(--color-text, #fff)',
                        fontWeight: row.isFinal ? 700 : 500,
                        whiteSpace: 'nowrap',
                        textAlign: 'right',
                      }}>
                        {row.value}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes cmFadeIn  { from { opacity:0 } to { opacity:1 } }
        @keyframes cmSlideUp { from { opacity:0; transform:translateY(24px) scale(.97) } to { opacity:1; transform:none } }
      `}</style>
    </div>
  )

  return createPortal(modal, document.body)
}
