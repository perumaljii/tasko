
from fastapi import FastAPI
from app.api.router import router as api_router

app = FastAPI(
    title="Tasko API",
    description="Tasko Project Management API",
    version="1.0.0",
)

app.include_router(api_router, prefix="/api")



#uvicorn app.main:app --reload