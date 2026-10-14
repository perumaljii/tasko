from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
)


class TicketStatusCreate(BaseModel):
    name: str = Field(min_length=1, max_length=50)
    category: str = Field(min_length=1, max_length=30)
    position: int = Field(ge=1)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("Status name cannot be empty.")

        return value

    @field_validator("category")
    @classmethod
    def validate_category(cls, value: str) -> str:
        value = value.strip().upper()

        if not value:
            raise ValueError("Status category cannot be empty.")

        return value


class TicketStatusResponse(BaseModel):
    id: UUID
    workspace_id: UUID
    name: str
    category: str
    position: int

    model_config = ConfigDict(from_attributes=True)