import Button from '../ui/Button';
import Modal from '../ui/Modal';
import FeedbackBanner from './FeedbackBanner';

function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  isSubmitting = false,
  error = null,
  onConfirm,
  onClose,
}) {
  return (
    <Modal
      open={open}
      onClose={isSubmitting ? () => {} : onClose}
      title={title}
      description={message}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? 'secondary' : 'primary'}
            onClick={onConfirm}
            isLoading={isSubmitting}
            className={destructive ? 'border-danger/60 text-danger hover:border-danger hover:text-danger' : ''}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      {error && <FeedbackBanner variant="error">{error}</FeedbackBanner>}
    </Modal>
  );
}

export default ConfirmDialog;
