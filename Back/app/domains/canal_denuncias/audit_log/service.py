from sqlalchemy.orm import Session

from . import repository
from .model import AuditLog


def log_action(
    db: Session,
    action: str,
    entity_type: str,
    entity_id: int | None = None,
    user_id: int | None = None,
    user_role: str | None = None,
    details: str | None = None,
) -> None:
    entry = AuditLog(
        user_id=user_id,
        user_role=user_role,
        action=action,
        entity_type=entity_type,
        entity_id=entity_id,
        details=details,
    )
    repository.add_log(db, entry)


def list_audit_logs(db: Session, entity_type: str | None, entity_id: int | None, limit: int) -> list[AuditLog]:
    return repository.list_logs(db, entity_type, entity_id, limit)
