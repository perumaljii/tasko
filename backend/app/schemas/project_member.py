from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class ProjectMemberCreate(BaseModel):
    user_id: UUID


class ProjectMemberResponse(BaseModel):
    id: UUID
    project_id: UUID
    user_id: UUID
    added_at: datetime

    model_config = ConfigDict(from_attributes=True)