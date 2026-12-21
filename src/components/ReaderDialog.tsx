import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';

export function ReaderDialog({ id, title, onClose, children, className = '' }: {
  id: string;
  title: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  return <dialog className={'chapter-dialog reader-dialog ' + className} ref={dialog} aria-labelledby={id}
    onCancel={(event) => { event.preventDefault(); onClose(); }}
    onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="dialog-body">
      <header>
        <h2 id={id}>{title}</h2>
        <button type="button" className="icon-button" aria-label={'Close ' + title.toLowerCase()} onClick={onClose}>
          <X size={20} />
        </button>
      </header>
      {children}
    </div>
  </dialog>;
}
