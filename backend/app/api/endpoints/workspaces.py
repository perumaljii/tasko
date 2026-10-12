
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session
import uuid

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.role import Role
from app.models.user import User
from app.models.workspace import Workspace, WorkspaceMember
from app.schemas.workspace import WorkspaceCreate, WorkspaceResponse, WorkspaceMemberResponse, WorkspaceMemberCreate


router = APIRouter(prefix="/workspace", tags=["Workspaces"])


@router.post(
    "/create",
    response_model=WorkspaceResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_workspace(
    payload: WorkspaceCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    name = payload.name.strip()

    if len(name) < 2:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Workspace name must contain at least 2 characters",
        )

    admin_role = db.scalar(
        select(Role).where(Role.name == "Admin")
    )

    if admin_role is None:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Admin role is not configured. Seed the roles first.",
        )

    try:
        workspace = Workspace(
            name=name,
            created_by=current_user.id,
            slug=None,
        )

        db.add(workspace)
        db.flush()

        membership = WorkspaceMember(
            workspace_id=workspace.id,
            user_id=current_user.id,
            role_id=admin_role.id,
        )

        db.add(membership)
        db.commit()
        db.refresh(workspace)

        return workspace

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A database conflict occurred while creating the workspace.",
        )

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create workspace.",
        )
        




@router.post(
    "/{workspace_id}/members",
    response_model=WorkspaceMemberResponse,
    status_code=status.HTTP_201_CREATED,
)
def assign_workspace_member(
    workspace_id: uuid.UUID,
    payload: WorkspaceMemberCreate,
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

    # 2. Check whether the logged-in user is an Admin
    # of this particular workspace.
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
            detail="Only workspace Admins can assign members.",
        )

    # 3. Check whether the target user exists and is active.
    member_user = db.get(User, payload.user_id)

    if member_user is None or not member_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active user not found.",
        )

    # 4. Find the requested role.
    role = db.scalar(
        select(Role).where(Role.name == payload.role)
    )

    if role is None:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Workspace role is not configured.",
        )

    # 5. Prevent duplicate membership.
    existing_membership = db.scalar(
        select(WorkspaceMember).where(
            WorkspaceMember.workspace_id == workspace_id,
            WorkspaceMember.user_id == payload.user_id,
        )
    )

    if existing_membership is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="User is already a member of this workspace.",
        )

    # 6. Create the membership.
    membership = WorkspaceMember(
        workspace_id=workspace_id,
        user_id=payload.user_id,
        role_id=role.id,
    )

    try:
        db.add(membership)
        db.commit()
        db.refresh(membership)

        return membership

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Membership already exists or a database constraint was violated.",
        )

    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to assign workspace member.",
        )

