import { useState } from 'react'
import { Pencil, Trash } from 'lucide-react'
import { getErrorMessage } from '../../services/apiError'
import type { Comment } from '../../types/api'
import { formatDateTime, formatRelativeTime } from '../../utils/format'
import { Alert } from '../ui/Alert'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { Textarea } from '../ui/Input'
import styles from './Comments.module.css'

export interface CommentItemProps {
  comment: Comment
  authorName: string | undefined
  /** The backend only lets authors edit or delete their own comments. */
  isOwn: boolean
  onUpdate: (body: string) => Promise<void>
  onDelete: () => Promise<void>
}

export function CommentItem({ comment, authorName, isOwn, onUpdate, onDelete }: CommentItemProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(comment.body)
  const [isSaving, setIsSaving] = useState(false)
  const [editError, setEditError] = useState<string | null>(null)

  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const isEdited = comment.updated_at !== comment.created_at
  const editorId = `comment-edit-${comment.id}`

  const startEditing = () => {
    setDraft(comment.body)
    setEditError(null)
    setIsEditing(true)
  }

  const save = async () => {
    const body = draft.trim()
    if (!body) {
      setEditError('Comment cannot be empty.')
      return
    }
    if (body === comment.body) {
      setIsEditing(false)
      return
    }
    setIsSaving(true)
    setEditError(null)
    try {
      await onUpdate(body)
      setIsEditing(false)
    } catch (error) {
      setEditError(getErrorMessage(error))
    } finally {
      setIsSaving(false)
    }
  }

  const confirmDelete = async () => {
    setIsDeleting(true)
    setDeleteError(null)
    try {
      // On success the parent removes this comment, unmounting the dialog.
      await onDelete()
    } catch (error) {
      setDeleteError(getErrorMessage(error))
      setIsDeleting(false)
    }
  }

  return (
    <li className={styles.comment}>
      <Avatar name={authorName ?? '?'} seed={comment.author_id} size="md" />
      <div className={styles.body}>
        <div className={styles.header}>
          <span className={styles.author}>{authorName ?? 'Unknown user'}</span>
          <time className={styles.time} dateTime={comment.created_at} title={formatDateTime(comment.created_at)}>
            {formatRelativeTime(comment.created_at)}
          </time>
          {isEdited && (
            <span className={styles.time} title={`Edited ${formatDateTime(comment.updated_at)}`}>
              (edited)
            </span>
          )}
        </div>

        {isEditing ? (
          <div className={styles.editor}>
            <label htmlFor={editorId} className="visually-hidden">
              Edit comment
            </label>
            <Textarea
              id={editorId}
              value={draft}
              rows={3}
              autoFocus
              disabled={isSaving}
              invalid={Boolean(editError)}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) void save()
                if (event.key === 'Escape') setIsEditing(false)
              }}
            />
            {editError && <Alert tone="error">{editError}</Alert>}
            <div className={styles.editorActions}>
              <Button size="sm" onClick={() => setIsEditing(false)} disabled={isSaving}>
                Cancel
              </Button>
              <Button size="sm" variant="primary" onClick={save} isLoading={isSaving}>
                Save
              </Button>
            </div>
          </div>
        ) : (
          <>
            <p className={styles.text}>{comment.body}</p>
            {isOwn && (
              <div className={styles.actions}>
                <Button variant="ghost" size="sm" icon={<Pencil size={13} aria-hidden />} onClick={startEditing}>
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<Trash size={13} aria-hidden />}
                  onClick={() => {
                    setDeleteError(null)
                    setIsConfirmingDelete(true)
                  }}
                >
                  Delete
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {isOwn && (
        <ConfirmDialog
          open={isConfirmingDelete}
          title="Delete comment?"
          message="This comment will be permanently removed. This can't be undone."
          confirmLabel="Delete comment"
          destructive
          isLoading={isDeleting}
          error={deleteError}
          onConfirm={confirmDelete}
          onClose={() => setIsConfirmingDelete(false)}
        />
      )}
    </li>
  )
}
