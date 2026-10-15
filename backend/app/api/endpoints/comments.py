
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.comment import Comment
from app.models.project import Project
from app.models.ticket import Ticket
from app.models.user import User
from app.models.workspace import WorkspaceMember
from app.schemas.comment import (
    CommentCreate,
    CommentResponse,
    CommentUpdate,
)

router = APIRouter(tags=["Comments"])


def get_accessible_ticket(
    ticket_id: UUID,
    current_user: User,
    db: Session,
) -> Ticket:
    ticket = db.get(Ticket, ticket_id)

    if ticket is None:
        raise HTTPException(
            status_code=404,
            detail="Ticket not found.",
        )

    project = db.get(Project, ticket.project_id)

    if project is None:
        raise HTTPException(
            status_code=404,
            detail="Project not found.",
        )

    membership = db.scalar(
        select(WorkspaceMember).where(
            WorkspaceMember.workspace_id == project.workspace_id,
            WorkspaceMember.user_id == current_user.id,
        )
    )

    if membership is None:
        raise HTTPException(
            status_code=403,
            detail="You are not a member of this workspace.",
        )

    return ticket


@router.post(
    "/tickets/{ticket_id}/comments/create",
    response_model=CommentResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_comment(
    ticket_id: UUID,
    payload: CommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    ticket = get_accessible_ticket(
        ticket_id,
        current_user,
        db,
    )

    comment = Comment(
        ticket_id=ticket.id,
        author_id=current_user.id,
        body=payload.body,
    )

    try:
        db.add(comment)
        db.commit()
        db.refresh(comment)

        return comment

    except SQLAlchemyError as exc:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to create comment.",
        ) from exc
        


@router.patch(
    "/comments/{comment_id}/update",
    response_model=CommentResponse,
)
def update_comment(
    comment_id: UUID,
    payload: CommentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    comment = db.get(Comment, comment_id)

    if comment is None:
        raise HTTPException(
            status_code=404,
            detail="Comment not found.",
        )

    get_accessible_ticket(
        comment.ticket_id,
        current_user,
        db,
    )

    if comment.author_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can only edit your own comments.",
        )

    comment.body = payload.body

    try:
        db.commit()
        db.refresh(comment)

        return comment

    except SQLAlchemyError as exc:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to update comment.",
        ) from exc




@router.get(
    "/tickets/{ticket_id}/comments/list",
    response_model=list[CommentResponse],
)
def get_comments(
    ticket_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # 1. Check ticket access
    get_accessible_ticket(
        ticket_id=ticket_id,
        current_user=current_user,
        db=db,
    )

    # 2. Fetch comments for the ticket
    statement = (
        select(Comment)
        .where(Comment.ticket_id == ticket_id)
        .order_by(Comment.created_at.asc())
    )

    comments = db.scalars(statement).all()

    return comments




@router.delete(
    "/comments/{comment_id}",
    status_code=status.HTTP_200_OK,
)
def delete_comment(
    comment_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # 1. Find the comment
    comment = db.get(Comment, comment_id)

    if comment is None:
        raise HTTPException(
            status_code=404,
            detail="Comment not found.",
        )

    # 2. Check access to the ticket's workspace
    get_accessible_ticket(
        ticket_id=comment.ticket_id,
        current_user=current_user,
        db=db,
    )

    # 3. Only the comment author can delete it
    if comment.author_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can only delete your own comments.",
        )

    # 4. Delete the comment
    db.delete(comment)
    db.commit()

    return {
        "status_code": status.HTTP_200_OK,
        "message": "Comment deleted successfully.",
    }

