import { useEffect, useId, useRef, type FormEvent, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { Button } from './Button'
import styles from './Modal.module.css'

export interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  description?: ReactNode
  size?: 'md' | 'lg'
  /** Prevents dismissal (Escape, backdrop, close button) while a request is in flight. */
  dismissible?: boolean
  children: ReactNode
}

/**
 * Built on the native <dialog> element, which provides focus trapping,
 * Escape handling and an inert background. Content mounts only while open,
 * so forms start fresh each time.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  size = 'md',
  dismissible = true,
  children,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  const requestClose = () => {
    if (dismissible) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      className={[styles.dialog, size === 'lg' && styles.lg].filter(Boolean).join(' ')}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        requestClose()
      }}
      onClick={(event) => {
        // Clicks on the dialog element itself (not its content) land on the backdrop.
        if (event.target === dialogRef.current) requestClose()
      }}
    >
      {open && (
        <>
          <div className={styles.header}>
            <div>
              <h2 id={titleId} className={styles.title}>
                {title}
              </h2>
              {description && <p className={styles.description}>{description}</p>}
            </div>
            <Button
              variant="ghost"
              size="sm"
              iconOnly
              aria-label="Close dialog"
              onClick={requestClose}
              disabled={!dismissible}
            >
              <X size={16} aria-hidden />
            </Button>
          </div>
          {children}
        </>
      )}
    </dialog>
  )
}

/** Body (+ optional footer) layout for non-form Modal content. */
export function ModalBody({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  return (
    <>
      <div className={styles.body}>{children}</div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </>
  )
}

export interface ModalFormProps {
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  children: ReactNode
  footer: ReactNode
}

/** Body + footer layout for a form inside a Modal. */
export function ModalForm({ onSubmit, children, footer }: ModalFormProps) {
  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <div className={styles.body}>{children}</div>
      <div className={styles.footer}>{footer}</div>
    </form>
  )
}
