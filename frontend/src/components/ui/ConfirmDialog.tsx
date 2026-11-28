import type { ReactNode } from 'react'
import { Alert } from './Alert'
import { Button } from './Button'
import { Modal, ModalForm } from './Modal'

export interface ConfirmDialogProps {
  open: boolean
  title: string
  message: ReactNode
  confirmLabel: string
  onConfirm: () => void
  onClose: () => void
  isLoading?: boolean
  error?: string | null
  destructive?: boolean
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  onConfirm,
  onClose,
  isLoading = false,
  error,
  destructive = false,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} dismissible={!isLoading}>
      <ModalForm
        onSubmit={(event) => {
          event.preventDefault()
          onConfirm()
        }}
        footer={
          <>
            <Button onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" variant={destructive ? 'danger' : 'primary'} isLoading={isLoading}>
              {confirmLabel}
            </Button>
          </>
        }
      >
        {error && <Alert tone="error">{error}</Alert>}
        <p>{message}</p>
      </ModalForm>
    </Modal>
  )
}
