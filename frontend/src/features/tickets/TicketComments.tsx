import { useCallback } from 'react'
import { CommentComposer } from '../../components/tickets/CommentComposer'
import { CommentItem } from '../../components/tickets/CommentItem'
import { Card } from '../../components/ui/Card'
import { ErrorState } from '../../components/ui/EmptyState'
import { PageLoader } from '../../components/ui/Spinner'
import { useAsync } from '../../hooks/useAsync'
import { commentService } from '../../services/commentService'
import { fullName } from '../../utils/format'
import { useAuth } from '../auth/authContext'
import type { Person } from '../projects/projectContext'
import styles from '../../components/tickets/Comments.module.css'

export interface TicketCommentsProps {
  ticketId: string
  people: ReadonlyMap<string, Person>
}

export function TicketComments({ ticketId, people }: TicketCommentsProps) {
  const { user } = useAuth()
  const fetchComments = useCallback(
    (signal: AbortSignal) => commentService.list(ticketId, signal),
    [ticketId],
  )
  const comments = useAsync(fetchComments)
  const { setData } = comments

  const addComment = async (body: string) => {
    const created = await commentService.create(ticketId, body)
    setData((current) => [...current, created])
  }

  const updateComment = async (commentId: string, body: string) => {
    const updated = await commentService.update(commentId, body)
    setData((current) => current.map((comment) => (comment.id === updated.id ? updated : comment)))
  }

  const deleteComment = async (commentId: string) => {
    await commentService.remove(commentId)
    setData((current) => current.filter((comment) => comment.id !== commentId))
  }

  return (
    <Card title="Comments" count={comments.data?.length}>
      {comments.error ? (
        <ErrorState
          compact
          title="Couldn't load comments"
          message={comments.error.message}
          onRetry={comments.reload}
        />
      ) : !comments.data ? (
        <PageLoader label="Loading comments…" />
      ) : comments.data.length === 0 ? (
        <p className={styles.empty}>No comments yet. Start the discussion below.</p>
      ) : (
        <ul className={styles.list}>
          {comments.data.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              authorName={
                comment.author_id === user?.id ? fullName(user) : people.get(comment.author_id)?.name
              }
              isOwn={comment.author_id === user?.id}
              onUpdate={(body) => updateComment(comment.id, body)}
              onDelete={() => deleteComment(comment.id)}
            />
          ))}
        </ul>
      )}

      {user && comments.data && (
        <CommentComposer
          currentUserId={user.id}
          currentUserName={fullName(user)}
          onSubmit={addComment}
        />
      )}
    </Card>
  )
}
