from sqlalchemy.orm import Session

from .model import AuditLog


def add_log(db: Session, entry: AuditLog) -> AuditLog:
    db.add(entry)
    db.commit()
    return entry


def list_logs(db: Session, entity_type: str | None, entity_id: int | None, limit: int) -> list[AuditLog]:
    query = db.query(AuditLog)
    if entity_type:
        query = query.filter(AuditLog.entity_type == entity_type)
    if entity_id:
        query = query.filter(AuditLog.entity_id == entity_id)
    return query.order_by(AuditLog.timestamp.desc()).limit(limit).all()
