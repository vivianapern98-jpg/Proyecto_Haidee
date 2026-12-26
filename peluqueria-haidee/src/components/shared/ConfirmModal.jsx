import { useEffect } from 'react';

export default function ConfirmModal({
  open,
  title = 'Confirmar acción',
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  danger = true,
  onConfirm,
  onCancel
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onCancel?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="shared-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onCancel}
    >
      <div className="shared-modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="shared-modal-close"
          onClick={onCancel}
          aria-label="Cerrar"
        >
          ×
        </button>
        <h3 id="confirm-modal-title">{title}</h3>
        <p className="shared-modal-text">{message}</p>
        <div className="shared-modal-actions">
          <button type="button" className="shared-btn shared-btn--ghost" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={`shared-btn ${danger ? 'shared-btn--danger' : 'shared-btn--primary'}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
