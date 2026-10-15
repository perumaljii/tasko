
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.project import Project
from app.models.project_member import ProjectMember
from app.models.ticket import Ticket
from app.models.ticket_status import TicketStatus
from app.models.user import User
from app.models.workspace import WorkspaceMember
from app.schemas.ticket import TicketCreate, TicketResponse, TicketUpdate

router = APIRouter(tags=["Tickets"])


@router.post(
    "/tickets/create",
    response_model=TicketResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_ticket(
    payload: TicketCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # 1. Check whether the project exists.
    project = db.get(Project, payload.project_id)

    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found.",
        )

    # 2. Check whether the current user belongs to the workspace.
    workspace_membership = db.scalar(
        select(WorkspaceMember).where(
            WorkspaceMember.workspace_id == project.workspace_id,
            WorkspaceMember.user_id == current_user.id,
        )
    )

    if workspace_membership is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not a member of this workspace.",
        )

    # 3. Check whether the status belongs to this workspace.
    ticket_status = db.scalar(
        select(TicketStatus).where(
            TicketStatus.id == payload.status_id,
            TicketStatus.workspace_id == project.workspace_id,
        )
    )

    if ticket_status is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ticket status does not belong to this workspace.",
        )

    # 4. If an assignee is provided, verify project membership.
    if payload.assignee_id is not None:
        assignee = db.get(User, payload.assignee_id)

        if assignee is None or not assignee.is_active:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Active assignee not found.",
            )

        project_membership = db.scalar(
            select(ProjectMember).where(
                ProjectMember.project_id == project.id,
                ProjectMember.user_id == payload.assignee_id,
            )
        )

        if project_membership is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Assignee is not a member of this project.",
            )

    # 5. Create the ticket.
    ticket = Ticket(
        project_id=project.id,
        status_id=ticket_status.id,
        reporter_id=current_user.id,
        assignee_id=payload.assignee_id,
        title=payload.title,
        description=payload.description,
        priority=payload.priority,
        due_date=payload.due_date,
    )

    try:
        db.add(ticket)
        db.commit()
        db.refresh(ticket)

        return ticket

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
            detail="Unable to create ticket.",
        ) from exc





@router.patch("/tickets/{ticket_id}/update", response_model=TicketResponse)
def update_ticket(
    ticket_id: UUID,
    payload: TicketUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # 1. Find the ticket
    ticket = db.get(Ticket, ticket_id)

    if ticket is None:
        raise HTTPException(
            status_code=404,
            detail="Ticket not found.",
        )

    # 2. Check workspace membership
    project = db.get(Project, ticket.project_id)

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

    # 3. Get only the fields sent by the client
    update_data = payload.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="Provide at least one field to update.",
        )

    # 4. Validate fields that cannot be null
    for field in ("title", "status_id", "priority"):
        if field in update_data and update_data[field] is None:
            raise HTTPException(
                status_code=422,
                detail=f"{field} cannot be null.",
            )

    # 5. Validate the new status belongs to this workspace
    if update_data.get("status_id") is not None:
        new_status = db.scalar(
            select(TicketStatus).where(
                TicketStatus.id == update_data["status_id"],
                TicketStatus.workspace_id == project.workspace_id,
            )
        )

        if new_status is None:
            raise HTTPException(
                status_code=400,
                detail="Ticket status does not belong to this workspace.",
            )

    # 6. Validate the assignee, if provided
    if update_data.get("assignee_id") is not None:
        assignee = db.get(User, update_data["assignee_id"])

        if assignee is None or not assignee.is_active:
            raise HTTPException(
                status_code=404,
                detail="Active assignee not found.",
            )

        project_membership = db.scalar(
            select(ProjectMember).where(
                ProjectMember.project_id == project.id,
                ProjectMember.user_id == assignee.id,
            )
        )

        if project_membership is None:
            raise HTTPException(
                status_code=400,
                detail="Assignee is not a member of this project.",
            )

    # 7. Apply the changes
    try:
        for field, value in update_data.items():
            setattr(ticket, field, value)

        db.commit()
        db.refresh(ticket)

        return ticket

    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="A database constraint was violated.",
        ) from exc

    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update ticket.",
        ) from exc





@router.get(
    "/projects/{project_id}/tickets/list",
    response_model=list[TicketResponse],
)
def get_tickets(
    project_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # 1. Check whether the project exists
    project = db.get(Project, project_id)

    if project is None:
        raise HTTPException(
            status_code=404,
            detail="Project not found.",
        )

    # 2. Check whether the user belongs to the project's workspace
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

    # 3. Fetch tickets belonging to the project
    statement = (
        select(Ticket)
        .where(Ticket.project_id == project_id)
        .order_by(Ticket.created_at.desc())
    )

    tickets = db.scalars(statement).all()

    return tickets
