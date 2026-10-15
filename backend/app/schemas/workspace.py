
from datetime import datetime
from uuid import UUID
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


class WorkspaceCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)


class WorkspaceResponse(BaseModel):
    id: UUID
    name: str
    created_by: UUID
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
    

class WorkspaceMemberCreate(BaseModel):
    user_id: UUID
    role: Literal["Admin", "Member", "Viewer"] = "Member"


class WorkspaceMemberResponse(BaseModel):
    id: UUID
    workspace_id: UUID
    user_id: UUID
    role_id: UUID
    joined_at: datetime

    model_config = ConfigDict(from_attributes=True)


class WorkspaceMemberListResponse(BaseModel):
    id: UUID
    workspace_id: UUID
    user_id: UUID
    first_name: str
    last_name: str
    email: str
    role: str
    joined_at: datetime

    model_config = ConfigDict(from_attributes=True)