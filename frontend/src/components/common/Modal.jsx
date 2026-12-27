import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import './common-material.css';

export default function Modal({ isOpen, onClose, title, subtitle, children, maxWidth = 'max-w-lg' }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();
  const descriptionId = useId();
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const opener = document.activeElement;
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus({ preventScroll: true });
    const handleKey = (event) => {
      const visibleDialogs = Array.from(document.querySelectorAll('[role="dialog"][aria-modal="true"]'));
      if (visibleDialogs[visibleDialogs.length - 1] !== dialog) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current?.();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = Array.from(dialog.querySelectorAll(
        'button:not([disabled]),a[href],input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])'
      )).filter((node) => node.tabIndex >= 0 && node.getClientRects().length);
      if (!focusable.length) { event.preventDefault(); dialog.focus(); return; }
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (!dialog.contains(document.activeElement) ||
          (event.shiftKey && document.activeElement === first) ||
          (!event.shiftKey && document.activeElement === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus({ preventScroll: true });
    };
  }, [isOpen]);

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-3 sm:p-6">
      <div className="wgp-scrim fixed inset-0 bg-overlay/75" onClick={onClose} aria-hidden="true" />
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId}
        aria-describedby={subtitle ? descriptionId : undefined} tabIndex={-1}
        className={`modal-pop wgp-mica wgp-specular wgp-enter wg-material-dialog relative z-10 flex max-h-[calc(100dvh-1.5rem)] w-full ${maxWidth} min-w-0 flex-col overflow-hidden rounded-panel border border-surface-control bg-surface shadow-elevated sm:max-h-[calc(100dvh-3rem)]`}>
        <div className="wg-material-dialog-head flex shrink-0 items-start justify-between gap-4 border-b border-rule bg-canvas-subtle px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h2 id={titleId} className="break-words text-2xl font-semibold text-ink">{title}</h2>
            {subtitle && <p id={descriptionId} className="wg-meta mt-1">{subtitle}</p>}
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close dialog"
            className="wg-material-dialog-close wgp-action grid h-10 w-10 shrink-0 place-items-center rounded-control border border-surface-control bg-surface-raised text-ink hover:bg-canvas">
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}
