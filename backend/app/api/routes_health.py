from fastapi import APIRouter

from app.config import get_settings

router = APIRouter()


@router.get("/health")
def health_check() -> dict:
    settings = get_settings()
    return {"status": "healthy", "version": settings.version}
