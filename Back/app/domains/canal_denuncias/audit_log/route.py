from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security.permissions import require_roles
from app.domains.canal_denuncias.users.model import RoleName

from . import service
from .schema import AuditLogOut

router = APIRouter(prefix="/api/admin/audit-logs", tags=["audit"])


@router.get(
    "",
    response_model=list[AuditLogOut],
    dependencies=[Depends(require_roles(RoleName.AUDITOR, RoleName.SUPERVISOR))],
)
def list_audit_logs(
    entity_type: str | None = Query(default=None),
    entity_id: int | None = Query(default=None),
    limit: int = Query(default=200, le=1000),
    db: Session = Depends(get_db),
):
    return service.list_audit_logs(db, entity_type, entity_id, limit)
