from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security.permissions import require_roles
from app.domains.canal_denuncias.users.model import RoleName

from . import service
from .schema import CategoryCreate, CategoryOut

router = APIRouter(tags=["categories"])


@router.get("/api/public/categories", response_model=list[CategoryOut])
def list_public_categories(db: Session = Depends(get_db)):
    return service.list_active_categories(db)


@router.post(
    "/api/admin/categories",
    response_model=CategoryOut,
    dependencies=[Depends(require_roles(RoleName.ADMIN_TECNICO))],
)
def create_category(payload: CategoryCreate, db: Session = Depends(get_db)):
    return service.create_category(db, payload)
