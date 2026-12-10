import { AlertTriangle } from "lucide-react";
import { Button, Modal } from "./ui";

interface ConfirmModalProps {
  title: string;
  itemName: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  title,
  itemName,
  description = "This action cannot be undone.",
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <Modal title={title} onClose={onCancel} closeDisabled={loading}>
      <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50/70 p-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-700">
          <AlertTriangle className="h-5 w-5" />
        </span>
        <div className="min-w-0 text-sm">
          <p className="font-medium text-stone-900">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-red-800">&ldquo;{itemName}&rdquo;</span>?
          </p>
          <p className="mt-1 text-stone-600">{description}</p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-end gap-2">
        <Button variant="secondary" onClick={onCancel} disabled={loading}>
          {cancelLabel}
        </Button>
        <Button variant="danger" onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
