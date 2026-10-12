import re
from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator


class ProjectCreate(BaseModel):
    workspace_id: UUID

    name: str = Field(min_length=1, max_length=150)

    description: str | None = None

    project_key: str = Field(min_length=1, max_length=10)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("Project name cannot be empty.")

        return value

    @field_validator("project_key")
    @classmethod
    def validate_project_key(cls, value: str) -> str:
        value = value.strip().upper()

        if not re.fullmatch(r"[A-Z][A-Z0-9]{0,9}", value):
            raise ValueError(
                "Project key must start with a letter and contain "
                "only uppercase letters and numbers, up to 10 characters."
            )

        return value


class ProjectResponse(BaseModel):
    id: UUID
    workspace_id: UUID
    name: str
    description: str | None
    project_key: str
    created_by: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)