from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security.permissions import require_roles

from . import service
from .model import RoleName, User
from .schema import InvestigatorOut, UserCreate, UserOut, UserUpdate

router = APIRouter(prefix="/api/admin/users", tags=["admin-users"])


@router.get("", response_model=list[UserOut], dependencies=[Depends(require_roles(RoleName.ADMIN_TECNICO))])
def list_admin_users(db: Session = Depends(get_db)):
    return service.list_all_users(db)


@router.get(
    "/investigators",
    response_model=list[InvestigatorOut],
    dependencies=[Depends(require_roles(RoleName.RECEPTOR, RoleName.SUPERVISOR))],
)
def list_investigators(db: Session = Depends(get_db)):
    return service.list_investigators(db)


@router.post("", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def create_admin_user(
    payload: UserCreate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(RoleName.ADMIN_TECNICO)),
):
    try:
        return service.create_user(db, payload, admin)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.patch("/{user_id}", response_model=UserOut)
def update_admin_user(
    user_id: int,
    payload: UserUpdate,
    db: Session = Depends(get_db),
    admin: User = Depends(require_roles(RoleName.ADMIN_TECNICO)),
):
    try:
        return service.update_user(db, user_id, payload, admin)
    except LookupError as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
