import { useEffect, useRef, type ReactNode } from "react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** 指向標題元素的 id（aria-labelledby） */
  labelledBy: string;
  children: ReactNode;
  className?: string;
}

/**
 * 原生 <dialog>（Modern Web Guidance：dialog 指南）。
 * 不額外加 role="dialog"/aria-modal/_focus trap；Esc 與返回手勢由瀏覽器處理，
 * cancel 事件轉呼叫 onClose，保持由父層控制開關。
 */
export default function Modal({ open, onClose, labelledBy, children, className = "" }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    else if (!open && d.open) d.close();
    return () => {
      if (d.open) d.close();
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className={`m-auto max-h-[min(90dvh,720px)] w-[calc(100%-2rem)] max-w-[400px] overflow-y-auto rounded-3xl border-none bg-white p-0 text-[var(--text)] shadow-2xl ${className}`}
    >
      {children}
    </dialog>
  );
}
