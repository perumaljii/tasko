from datetime import datetime
from uuid import UUID

from pydantic import BaseModel


class TicketAttachmentResponse(BaseModel):
    id: UUID
    ticket_id: UUID
    file_name: str
    content_type: str
    created_at: datetime
    updated_at: datetime
    # Presigned S3 URL; expires after a few minutes, so clients should refetch rather than store it.
    url: str
