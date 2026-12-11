import { useEffect, useRef } from 'react';
// Native <dialog>: focus trapping and Escape come for free
export default function Dialog({ open, onClose, className, title, children }) {
  const ref = useRef(null);
  useEffect(() => { const d = ref.current; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  return (
    <dialog ref={ref} className={className} aria-label={title} onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="dlg-in">
        <div className="dlg-head"><h2>{title}</h2><button type="button" className="x" onClick={onClose} aria-label="Close">×</button></div>
        {open && children}
      </div>
    </dialog>
  );
}
