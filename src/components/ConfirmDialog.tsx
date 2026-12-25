import Modal from "./Modal";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmText = "確定",
  cancelText = "取消",
  danger = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onCancel} labelledBy="confirm-title" className="p-5">
      <h2 id="confirm-title" className="text-lg font-bold">
        {title}
      </h2>
      {message ? <p className="mt-2 text-sm leading-relaxed text-gray-500">{message}</p> : null}
      <div className="mt-5 flex justify-end gap-2">
        <button
          type="button"
          autoFocus
          onClick={onCancel}
          className="rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700"
        >
          {cancelText}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className={`rounded-full px-4 py-2 text-sm font-bold text-white ${
            danger ? "bg-red-500" : ""
          }`}
          style={danger ? undefined : { background: "var(--primary)" }}
        >
          {confirmText}
        </button>
      </div>
    </Modal>
  );
}