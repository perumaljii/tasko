from fastapi import APIRouter
from app.api.endpoints.health import router as health_router
from app.api.endpoints.auth import router as auth_router
from app.api.endpoints.workspaces import router as workspace_router
from app.api.endpoints.projects import router as project_router
from app.api.endpoints.ticket_statuses import router as ticket_status_router
from app.api.endpoints.tickets import router as ticket_router
from app.api.endpoints.comments import router as comment_router
from app.api.endpoints.ticket_attachments import router as ticket_attachment_router

router = APIRouter()
router.include_router(health_router)
router.include_router(auth_router)
router.include_router(workspace_router)
router.include_router(project_router)
router.include_router(ticket_status_router)
router.include_router(ticket_router)
router.include_router(comment_router)
router.include_router(ticket_attachment_router)