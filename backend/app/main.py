from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import router as api_router
from app.core.config import settings

app = FastAPI(
    title="Tasko API",
    description="Tasko Project Management API",
    version="1.0.0",
)

# The frontend calls the API directly from the browser, so its origin must be allowed.
# Auth uses a Bearer token header, not cookies, so credentials stay disabled.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_allowed_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api")


# uvicorn app.main:app --reload
