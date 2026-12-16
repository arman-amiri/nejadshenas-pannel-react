import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'

interface UnbanConfirmModalProps {
  isOpen: boolean
  isSubmitting: boolean
  error: string
  onClose: () => void
  onConfirm: () => void
}

export function UnbanConfirmModal({
  isOpen,
  isSubmitting,
  error,
  onClose,
  onConfirm,
}: UnbanConfirmModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="تأیید رفع مسدودی"
      closeOnEscape={!isSubmitting}
      closeOnOverlayClick={!isSubmitting}
    >
      <p className="mb-5 text-xs text-text-secondary md:text-sm">
        آیا مطمئن هستید که می‌خواهید مسدودی این کاربر را لغو کنید؟
      </p>
      {error && <p className="mb-4 text-xs text-error md:text-sm" role="alert">{error}</p>}
      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
          انصراف
        </Button>
        <Button onClick={onConfirm} loading={isSubmitting}>
          تأیید و رفع مسدودی
        </Button>
      </div>
    </Modal>
  )
}
