import { useState, type FormEvent, type KeyboardEvent } from 'react'
import { getErrorMessage } from '../../services/apiError'
import { Alert } from '../ui/Alert'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { Textarea } from '../ui/Input'
import styles from './Comments.module.css'

export interface CommentComposerProps {
  currentUserName: string
  currentUserId: string
  onSubmit: (body: string) => Promise<void>
}

export function CommentComposer({ currentUserName, currentUserId, onSubmit }: CommentComposerProps) {
  const [draft, setDraft] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (event?: FormEvent) => {
    event?.preventDefault()
    const body = draft.trim()
    if (!body) {
      setError('Write a comment before posting.')
      return
    }
    if (isSubmitting) return

    setIsSubmitting(true)
    setError(null)
    try {
      await onSubmit(body)
      setDraft('')
    } catch (submitError) {
      setError(getErrorMessage(submitError))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) void submit()
  }

  return (
    <form className={styles.composer} onSubmit={submit} noValidate>
      <Avatar name={currentUserName} seed={currentUserId} size="md" />
      <div className={styles.body}>
        <label htmlFor="new-comment" className="visually-hidden">
          Add a comment
        </label>
        <Textarea
          id="new-comment"
          placeholder="Add a comment…"
          rows={3}
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value)
            if (error) setError(null)
          }}
          onKeyDown={handleKeyDown}
          invalid={Boolean(error)}
          disabled={isSubmitting}
        />
        {error && (
          <div className={styles.editor}>
            <Alert tone="error">{error}</Alert>
          </div>
        )}
        <div className={`${styles.editor} ${styles.editorActions}`}>
          <span className={styles.shortcut}>Ctrl + Enter to post</span>
          <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
            Comment
          </Button>
        </div>
      </div>
    </form>
  )
}
