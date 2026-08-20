from datetime import datetime

from pydantic import BaseModel


class AuditLogOut(BaseModel):
    id: int
    user_id: int | None
    user_role: str | None
    action: str
    entity_type: str
    entity_id: int | None
    details: str | None
    timestamp: datetime

    class Config:
        from_attributes = True
