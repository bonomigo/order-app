import { useEffect } from 'react'

export function Toast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return undefined
    const t = setTimeout(onDismiss, toast.durationMs ?? 2400)
    return () => clearTimeout(t)
  }, [toast, onDismiss])

  if (!toast) return null

  return (
    <div className="toastWrap" aria-live="polite" aria-atomic="true">
      <div className={`toast toast--${toast.type ?? 'info'}`} role="status">
        <div className="toast__message">{toast.message}</div>
        <button type="button" className="toast__close" onClick={onDismiss} aria-label="알림 닫기">
          닫기
        </button>
      </div>
    </div>
  )
}

