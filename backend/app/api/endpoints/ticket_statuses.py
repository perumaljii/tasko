
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.role import Role
from app.models.user import User
from app.models.workspace import Workspace, WorkspaceMember
from app.models.ticket_status import TicketStatus
from app.schemas.ticket_status import (
    TicketStatusCreate,
    TicketStatusResponse,
)

router = APIRouter(prefix="/workspaces", tags=["Ticket Statuses"])


@router.post(
    "/{workspace_id}/statuses",
    response_model=TicketStatusResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_ticket_status(
    workspace_id: UUID,
    payload: TicketStatusCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # 1. Check whether the workspace exists.
    workspace = db.get(Workspace, workspace_id)

    if workspace is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workspace not found.",
        )

    # 2. Check whether the logged-in user is a workspace Admin.
    admin_membership = db.scalar(
        select(WorkspaceMember)
        .join(Role, WorkspaceMember.role_id == Role.id)
        .where(
            WorkspaceMember.workspace_id == workspace_id,
            WorkspaceMember.user_id == current_user.id,
            Role.name == "Admin",
        )
    )

    if admin_membership is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only workspace Admins can create ticket statuses.",
        )

    # 3. Check for a duplicate status name.
    existing_status = db.scalar(
        select(TicketStatus).where(
            TicketStatus.workspace_id == workspace_id,
            TicketStatus.name == payload.name,
        )
    )

    if existing_status is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This status name already exists in the workspace.",
        )

    # 4. Create the status.
    ticket_status = TicketStatus(
        workspace_id=workspace_id,
        name=payload.name,
        category=payload.category,
        position=payload.position,
    )

    try:
        db.add(ticket_status)
        db.commit()
        db.refresh(ticket_status)

        return ticket_status

    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A database constraint was violated.",
        ) from exc

    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create ticket status.",
        ) from exc




@router.get(
    "/{workspace_id}/statuses",
    response_model=list[TicketStatusResponse],
)
def list_ticket_statuses(
    workspace_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # 1. Check whether the workspace exists.
    workspace = db.get(Workspace, workspace_id)

    if workspace is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workspace not found.",
        )

    # 2. Check whether the current user belongs to the workspace.
    membership = db.scalar(
        select(WorkspaceMember).where(
            WorkspaceMember.workspace_id == workspace_id,
            WorkspaceMember.user_id == current_user.id,
        )
    )

    if membership is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not a member of this workspace.",
        )

    # 3. Fetch the workspace's statuses in board order.
    statement = (
        select(TicketStatus)
        .where(TicketStatus.workspace_id == workspace_id)
        .order_by(TicketStatus.position.asc(), TicketStatus.name.asc())
    )

    return db.scalars(statement).all()
