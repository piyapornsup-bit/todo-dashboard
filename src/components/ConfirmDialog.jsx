import { useEffect, useState } from 'react'

export default function ConfirmDialog({ title, message, confirmText = 'ลบ', onConfirm, onClose }) {
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function ok() {
    setBusy(true)
    await onConfirm()
    onClose()
  }

  return (
    <div className="backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal confirm" role="alertdialog" aria-modal="true" aria-label={title}>
        <div className="confirm-icon" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5" />
          </svg>
        </div>
        <h2>{title}</h2>
        <p className="muted">{message}</p>
        <div className="row end">
          <button className="btn" onClick={onClose} autoFocus>
            ยกเลิก
          </button>
          <button className="btn danger-solid" onClick={ok} disabled={busy}>
            {busy ? 'กำลังลบ...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}