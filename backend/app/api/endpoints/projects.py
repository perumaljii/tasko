from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.project import Project
from app.models.role import Role
from app.models.user import User
from app.models.workspace import Workspace, WorkspaceMember
from app.models.project_member import ProjectMember
from app.schemas.project import ProjectCreate, ProjectResponse
from app.schemas.project_member import ProjectMemberCreate, ProjectMemberResponse

router = APIRouter(prefix="/projects", tags=["Projects"])


@router.post(
    "/create",
    response_model=ProjectResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_project(
    payload: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # 1. Check whether the workspace exists.
    workspace = db.get(Workspace, payload.workspace_id)

    if workspace is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Workspace not found.",
        )

    # 2. Check the current user's membership and role.
    membership = db.scalar(
        select(WorkspaceMember)
        .join(Role, WorkspaceMember.role_id == Role.id)
        .where(
            WorkspaceMember.workspace_id == payload.workspace_id,
            WorkspaceMember.user_id == current_user.id,
        )
    )

    if membership is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not a member of this workspace.",
        )

    if membership.role.name not in ("Admin", "Member"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have permission to create projects.",
        )

    # 3. Create the project.
    project = Project(
        workspace_id=payload.workspace_id,
        name=payload.name,
        description=payload.description,
        project_key=payload.project_key,
        created_by=current_user.id,
    )

    try:
        db.add(project)
        db.commit()
        db.refresh(project)

        return project

    except IntegrityError as exc:
        db.rollback()

        # The unique constraint prevents duplicate project keys
        # within the same workspace.
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=(
                "This project key is already used in this workspace, "
                "or a database constraint was violated."
            ),
        ) from exc

    except SQLAlchemyError as exc:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to create project.",
        ) from exc
        
        
        
        
@router.post(
    "/{project_id}/members",
    response_model=ProjectMemberResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_project_member(
    project_id: UUID,
    payload: ProjectMemberCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # 1. Check whether the project exists.
    project = db.get(Project, project_id)

    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found.",
        )

    # 2. Only workspace Admins can manage project membership.
    admin_membership = db.scalar(
        select(WorkspaceMember)
        .join(Role, WorkspaceMember.role_id == Role.id)
        .where(
            WorkspaceMember.workspace_id == project.workspace_id,
            WorkspaceMember.user_id == current_user.id,
            Role.name == "Admin",
        )
    )

    if admin_membership is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only workspace Admins can manage project members.",
        )

    # 3. Check whether the target user exists and is active.
    target_user = db.get(User, payload.user_id)

    if target_user is None or not target_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active user not found.",
        )

    # 4. Check for existing project membership.
    existing_member = db.scalar(
        select(ProjectMember).where(
            ProjectMember.project_id == project_id,
            ProjectMember.user_id == payload.user_id,
        )
    )

    if existing_member is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="User is already a member of this project.",
        )

    # 5. Create the project membership.
    project_member = ProjectMember(
        project_id=project_id,
        user_id=payload.user_id,
    )

    try:
        db.add(project_member)
        db.commit()
        db.refresh(project_member)

        return project_member

    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Project membership already exists or a database constraint was violated.",
        ) from exc

    except SQLAlchemyError as exc:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to add project member.",
        ) from exc
