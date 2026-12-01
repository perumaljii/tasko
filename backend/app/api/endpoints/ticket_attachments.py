
import uuid
from pathlib import Path
from io import BytesIO

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
    status,
)
from PIL import Image
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user

from app.models.ticket import Ticket
from app.models.project import Project
from app.models.user import User
from app.models.workspace import WorkspaceMember
from app.models.ticket_attachment import TicketAttachment


from app.schemas.ticket_attachment import TicketAttachmentResponse

from app.services.s3_service import (
    upload_file_to_s3,
    delete_file_from_s3,
    generate_presigned_url,
)


router = APIRouter(
    prefix="/tickets",
    tags=["Ticket Attachments"],
)


MAX_IMAGE_SIZE = 5 * 1024 * 1024

ALLOWED_IMAGE_FORMATS = {
    "JPEG": "image/jpeg",
    "PNG": "image/png",
    "WEBP": "image/webp",
}

IMAGE_EXTENSIONS = {
    "JPEG": ".jpg",
    "PNG": ".png",
    "WEBP": ".webp",
}


def _get_ticket_for_member(
    db: Session,
    ticket_id: uuid.UUID,
    current_user: User,
    *,
    lock: bool = False,
) -> Ticket:
    """Return the ticket if the user belongs to its workspace, else raise 404/403."""
    query = select(Ticket).where(Ticket.id == ticket_id)
    if lock:
        query = query.with_for_update()

    ticket = db.scalar(query)

    if ticket is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Ticket not found.",
        )

    project = db.get(Project, ticket.project_id)

    if project is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Project not found.",
        )

    membership = db.scalar(
        select(WorkspaceMember).where(
            WorkspaceMember.workspace_id == project.workspace_id,
            WorkspaceMember.user_id == current_user.id,
        )
    )

    if membership is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not a member of this workspace.",
        )

    return ticket


def _to_response(attachment: TicketAttachment) -> TicketAttachmentResponse:
    return TicketAttachmentResponse(
        id=attachment.id,
        ticket_id=attachment.ticket_id,
        file_name=attachment.file_name,
        content_type=attachment.content_type,
        created_at=attachment.created_at,
        updated_at=attachment.updated_at,
        url=generate_presigned_url(attachment.object_key),
    )


@router.get(
    "/{ticket_id}/attachments",
    response_model=TicketAttachmentResponse | None,
)
def get_ticket_attachment(
    ticket_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return the ticket's attachment, or null when it has none."""
    ticket = _get_ticket_for_member(db, ticket_id, current_user)

    attachment = db.scalar(
        select(TicketAttachment).where(
            TicketAttachment.ticket_id == ticket.id
        )
    )

    return _to_response(attachment) if attachment is not None else None


@router.post(
    "/{ticket_id}/attachments",
    response_model=TicketAttachmentResponse,
    status_code=status.HTTP_201_CREATED,
)
def upload_ticket_attachment(
    ticket_id: uuid.UUID,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # 1-3. Find and lock the ticket; check workspace membership.
    # The lock serializes concurrent replacements of the single attachment.
    ticket = _get_ticket_for_member(db, ticket_id, current_user, lock=True)

    # 4. Find existing attachment.
    existing_attachment = db.scalar(
        select(TicketAttachment).where(
            TicketAttachment.ticket_id == ticket.id
        )
    )

    # 5. Read uploaded image.
    file_content = file.file.read(MAX_IMAGE_SIZE + 1)

    if not file_content:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Uploaded file is empty.",
        )

    if len(file_content) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail="Image size must not exceed 5 MB.",
        )

    # 6. Validate actual image content.
    try:
        with Image.open(BytesIO(file_content)) as image:
            image.verify()
            image_format = image.format

    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid image file.",
        )

    content_type = ALLOWED_IMAGE_FORMATS.get(image_format)

    if content_type is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only JPEG, PNG and WebP images are allowed.",
        )

    # 7. Generate a unique S3 object key.
    attachment_id = (
        existing_attachment.id
        if existing_attachment is not None
        else uuid.uuid4()
    )

    extension = IMAGE_EXTENSIONS[image_format]

    original_name = Path(file.filename or "image").name

    object_key = (
        f"tickets/{ticket.id}/attachments/"
        f"{uuid.uuid4()}{extension}"
    )

    # Track S3 upload status.
    s3_uploaded = False

    # Keep the old object key for deletion after DB commit.
    old_object_key = (
        existing_attachment.object_key
        if existing_attachment is not None
        else None
    )

    try:
        # 8. Upload new image to S3.
        upload_file_to_s3(
            file_content=file_content,
            object_key=object_key,
            content_type=content_type,
        )

        s3_uploaded = True

        # 9. Create or update attachment metadata.
        if existing_attachment is not None:

            # Replace existing attachment.
            existing_attachment.file_name = original_name[:255]
            existing_attachment.object_key = object_key
            existing_attachment.content_type = content_type

            attachment = existing_attachment

        else:

            # Create new attachment.
            attachment = TicketAttachment(
                id=attachment_id,
                ticket_id=ticket.id,
                file_name=original_name[:255],
                object_key=object_key,
                content_type=content_type,
            )

            db.add(attachment)

        # 10. Commit database changes.
        db.commit()
        db.refresh(attachment)

    except Exception as exc:

        # Rollback database changes.
        db.rollback()

        # Delete newly uploaded image if DB operation fails.
        if s3_uploaded:
            try:
                delete_file_from_s3(object_key)

            except Exception:
                # Log this failure for cleanup/reconciliation.
                pass

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to upload ticket attachment.",
        ) from exc

    finally:
        file.file.close()

    # 11. Delete old image after successful DB commit.
    if old_object_key:

        try:
            delete_file_from_s3(old_object_key)

        except Exception:
            # Log this failure for cleanup/reconciliation.
            pass

    # 12. Return attachment response.
    return _to_response(attachment)


@router.delete(
    "/{ticket_id}/attachments",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_ticket_attachment(
    ticket_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    # Lock the ticket so a concurrent upload can't interleave with the removal.
    ticket = _get_ticket_for_member(db, ticket_id, current_user, lock=True)

    attachment = db.scalar(
        select(TicketAttachment).where(
            TicketAttachment.ticket_id == ticket.id
        )
    )

    if attachment is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="This ticket has no attachment.",
        )

    object_key = attachment.object_key

    db.delete(attachment)
    db.commit()

    # Remove the file only after the row is gone, so the DB never points at a missing object.
    try:
        delete_file_from_s3(object_key)

    except Exception:
        # Log this failure for cleanup/reconciliation.
        pass
