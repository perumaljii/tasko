import { useCallback, useRef, useState, type DragEvent } from 'react'
import { ImagePlus, RefreshCw, Trash } from 'lucide-react'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { ErrorState } from '../../components/ui/EmptyState'
import { PageLoader } from '../../components/ui/Spinner'
import { useAsync } from '../../hooks/useAsync'
import { getErrorMessage } from '../../services/apiError'
import {
  ATTACHMENT_ACCEPTED_TYPES,
  attachmentService,
  validateAttachmentFile,
} from '../../services/attachmentService'
import { formatRelativeTime } from '../../utils/format'
import styles from './TicketAttachment.module.css'

export interface TicketAttachmentProps {
  ticketId: string
}

/**
 * The ticket's single issue image: shows it, and uploads or replaces it.
 * Render with `key={ticketId}` so local state resets when navigating between tickets.
 */
export function TicketAttachment({ ticketId }: TicketAttachmentProps) {
  const fetchAttachment = useCallback(
    (signal: AbortSignal) => attachmentService.get(ticketId, signal),
    [ticketId],
  )
  const attachment = useAsync(fetchAttachment)
  const { setData, reload } = attachment

  const inputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  // Presigned URLs expire; refetch once for a fresh one, then fall back to a link.
  const [hasRetriedImage, setHasRetriedImage] = useState(false)
  const [imageFailed, setImageFailed] = useState(false)

  const [isConfirmingRemove, setIsConfirmingRemove] = useState(false)
  const [isRemoving, setIsRemoving] = useState(false)
  const [removeError, setRemoveError] = useState<string | null>(null)

  const confirmRemove = async () => {
    setIsRemoving(true)
    setRemoveError(null)
    try {
      await attachmentService.remove(ticketId)
      setData(() => null)
      setIsConfirmingRemove(false)
      setUploadError(null)
      setHasRetriedImage(false)
      setImageFailed(false)
    } catch (error) {
      setRemoveError(getErrorMessage(error))
    } finally {
      setIsRemoving(false)
    }
  }

  const upload = async (file: File) => {
    const invalid = validateAttachmentFile(file)
    if (invalid) {
      setUploadError(invalid)
      return
    }

    setUploadError(null)
    setIsUploading(true)
    try {
      const uploaded = await attachmentService.upload(ticketId, file)
      setData(() => uploaded)
      setHasRetriedImage(false)
      setImageFailed(false)
    } catch (error) {
      setUploadError(getErrorMessage(error))
    } finally {
      setIsUploading(false)
    }
  }

  const handleImageError = () => {
    if (hasRetriedImage) {
      setImageFailed(true)
    } else {
      setHasRetriedImage(true)
      reload()
    }
  }

  const handleDragOver = (event: DragEvent) => {
    if (isUploading || !event.dataTransfer.types.includes('Files')) return
    event.preventDefault()
    setIsDragging(true)
  }

  const handleDrop = (event: DragEvent) => {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files[0]
    if (file && !isUploading) void upload(file)
  }

  if (attachment.error) {
    return (
      <ErrorState
        compact
        title="Couldn't load attachment"
        message={attachment.error.message}
        onRetry={reload}
      />
    )
  }

  // `undefined` while loading; `null` once loaded means the ticket has no image.
  if (attachment.data === undefined) {
    return <PageLoader label="Loading attachment…" />
  }

  const current = attachment.data

  return (
    <div
      className={[styles.section, isDragging && styles.dragging].filter(Boolean).join(' ')}
      onDragOver={handleDragOver}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept={ATTACHMENT_ACCEPTED_TYPES.join(',')}
        className={styles.input}
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          const file = event.target.files?.[0]
          // Reset so picking the same file again still fires a change.
          event.target.value = ''
          if (file) void upload(file)
        }}
      />

      {uploadError && <Alert tone="error">{uploadError}</Alert>}

      {current ? (
        <figure className={styles.figure}>
          {imageFailed ? (
            <p className={styles.imageFallback}>
              The image couldn't be displayed.{' '}
              <a href={current.url} target="_blank" rel="noreferrer">
                Open it in a new tab
              </a>
              .
            </p>
          ) : (
            <a href={current.url} target="_blank" rel="noreferrer" className={styles.imageLink}>
              <img
                src={current.url}
                alt={`Attachment: ${current.file_name}`}
                className={styles.image}
                onError={handleImageError}
              />
            </a>
          )}
          <figcaption className={styles.caption}>
            <span className={styles.fileName} title={current.file_name}>
              {current.file_name}
            </span>
            <span className={styles.time}>Updated {formatRelativeTime(current.updated_at)}</span>
            <Button
              size="sm"
              variant="ghost"
              icon={<RefreshCw size={14} aria-hidden />}
              isLoading={isUploading}
              onClick={() => inputRef.current?.click()}
              className={styles.replace}
            >
              {isUploading ? 'Uploading…' : 'Replace image'}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              icon={<Trash size={14} aria-hidden />}
              disabled={isUploading}
              onClick={() => {
                setRemoveError(null)
                setIsConfirmingRemove(true)
              }}
            >
              Remove
            </Button>
          </figcaption>
        </figure>
      ) : (
        <button
          type="button"
          className={styles.dropzone}
          onClick={() => inputRef.current?.click()}
          disabled={isUploading}
          aria-busy={isUploading || undefined}
        >
          <ImagePlus size={20} aria-hidden />
          <span className={styles.dropzoneTitle}>
            {isUploading ? 'Uploading…' : 'Attach an image of the issue'}
          </span>
          <span className={styles.dropzoneHint}>Click or drop a JPEG, PNG or WebP · up to 5 MB</span>
        </button>
      )}

      <ConfirmDialog
        open={isConfirmingRemove}
        title="Remove image?"
        message="The attached image will be permanently deleted from this ticket. This can't be undone."
        confirmLabel="Remove image"
        destructive
        isLoading={isRemoving}
        error={removeError}
        onConfirm={confirmRemove}
        onClose={() => setIsConfirmingRemove(false)}
      />
    </div>
  )
}
