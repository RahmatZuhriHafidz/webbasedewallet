// src/components/ui/ConfirmModal.jsx
import { useEffect } from 'react'

/**
 * Modal konfirmasi reusable.
 * @param {boolean}  isOpen      - tampilkan atau tidak
 * @param {string}   title       - judul modal
 * @param {string}   message     - pesan utama
 * @param {string}   confirmText - label tombol konfirmasi (default: "Ya, Lanjutkan")
 * @param {string}   cancelText  - label tombol batal (default: "Batal")
 * @param {function} onConfirm   - callback saat klik konfirmasi
 * @param {function} onCancel    - callback saat klik batal / klik backdrop
 * @param {boolean}  loading     - tampilkan spinner di tombol konfirmasi
 */
export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = 'Ya, Lanjutkan',
  cancelText  = 'Batal',
  onConfirm,
  onCancel,
  loading = false,
}) {
  // Tutup dengan ESC
  useEffect(() => {
    if (!isOpen) return
    const handler = (e) => { if (e.key === 'Escape') onCancel?.() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isOpen, onCancel])

  if (!isOpen) return null

  return (
    <div
      id="confirm-modal-backdrop"
      onClick={(e) => { if (e.target.id === 'confirm-modal-backdrop') onCancel?.() }}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: '16px',
        padding: '2rem',
        maxWidth: '420px',
        width: '100%',
        boxShadow: '0 24px 64px rgba(0,0,0,0.4)',
        animation: 'fadeUp 0.25s ease',
      }}>
        {/* Icon */}
        <div style={{
          width: 48, height: 48, borderRadius: '50%',
          background: 'var(--color-warning, #f59e0b)22',
          border: '1px solid var(--color-warning, #f59e0b)44',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.4rem', marginBottom: '1rem',
        }}>
          ⚠️
        </div>

        <h3 style={{ marginBottom: '0.5rem', fontSize: '1.1rem' }}>{title}</h3>
        <p className="text-muted" style={{ marginBottom: '1.5rem', fontSize: '0.9rem', lineHeight: 1.6 }}>
          {message}
        </p>

        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button
            id="confirm-modal-cancel"
            onClick={onCancel}
            disabled={loading}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: '8px',
              border: '1px solid var(--color-border)',
              background: 'transparent',
              color: 'var(--color-text)',
              cursor: 'pointer',
              fontSize: '0.9rem',
            }}
          >
            {cancelText}
          </button>
          <button
            id="confirm-modal-confirm"
            onClick={onConfirm}
            disabled={loading}
            style={{
              padding: '0.6rem 1.25rem',
              borderRadius: '8px',
              border: 'none',
              background: 'var(--color-primary)',
              color: '#fff',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '0.9rem',
              fontWeight: 600,
              opacity: loading ? 0.7 : 1,
              display: 'flex', alignItems: 'center', gap: '0.4rem',
            }}
          >
            {loading && (
              <span style={{
                width: 14, height: 14, borderRadius: '50%',
                border: '2px solid #ffffff55',
                borderTopColor: '#fff',
                display: 'inline-block',
                animation: 'spin 0.7s linear infinite',
              }} />
            )}
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}
