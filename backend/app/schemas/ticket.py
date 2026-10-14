
from datetime import date, datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator


class TicketCreate(BaseModel):
    project_id: UUID
    status_id: UUID

    title: str = Field(min_length=1, max_length=200)
    description: str | None = None

    priority: Literal["LOW", "MEDIUM", "HIGH", "URGENT"] = "MEDIUM"

    assignee_id: UUID | None = None
    due_date: date | None = None

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("Ticket title cannot be empty.")

        return value


class TicketResponse(BaseModel):
    id: UUID
    project_id: UUID
    status_id: UUID
    reporter_id: UUID
    assignee_id: UUID | None
    title: str
    description: str | None
    priority: str
    due_date: date | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
    

class TicketUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = None
    status_id: UUID | None = None
    priority: Literal["LOW", "MEDIUM", "HIGH", "URGENT"] | None = None
    assignee_id: UUID | None = None
    due_date: date | None = None

    @field_validator("title")
    @classmethod
    def validate_title(cls, value: str | None) -> str | None:
        if value is not None:
            value = value.strip()
            if not value:
                raise ValueError("Ticket title cannot be empty.")
        return value

