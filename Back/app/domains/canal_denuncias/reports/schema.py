from datetime import datetime

from pydantic import BaseModel, field_validator

from app.shared.utils import is_valid_email


class ReportCreate(BaseModel):
    is_anonymous: bool
    reporter_name: str | None = None
    reporter_email: str | None = None
    reporter_phone: str | None = None
    reporter_relation: str | None = None
    preferred_contact: str | None = None

    category_id: int
    company: str | None = None
    branch: str | None = None
    area: str | None = None

    incident_date: str | None = None
    incident_period: str | None = None
    location: str | None = None

    description: str
    involved_persons: str | None = None
    witnesses: str | None = None
    immediate_risk: bool = False
    previous_report: bool = False

    privacy_accepted: bool

    @field_validator(
        "reporter_name", "reporter_email", "reporter_phone", "reporter_relation",
        "preferred_contact", "company", "branch", "area", "incident_date",
        "incident_period", "location", "involved_persons", "witnesses",
        mode="before",
    )
    @classmethod
    def blank_to_none(cls, v: str | None) -> str | None:
        if isinstance(v, str) and not v.strip():
            return None
        return v

    @field_validator("reporter_email")
    @classmethod
    def validate_reporter_email(cls, v: str | None) -> str | None:
        if v is not None and not is_valid_email(v):
            raise ValueError("Correo invalido")
        return v

    @field_validator("privacy_accepted")
    @classmethod
    def must_accept_privacy(cls, v: bool) -> bool:
        if not v:
            raise ValueError("Debe aceptar el aviso de privacidad")
        return v

    @field_validator("description")
    @classmethod
    def description_not_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("La descripcion es obligatoria")
        return v


class ReportCreateResponse(BaseModel):
    tracking_id: str
    access_key: str


class ReportLookupRequest(BaseModel):
    tracking_id: str
    access_key: str


class MessageOut(BaseModel):
    id: int
    sender_type: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True


class AttachmentOut(BaseModel):
    id: int
    original_filename: str
    content_type: str
    size_bytes: int
    created_at: datetime

    class Config:
        from_attributes = True


class ReportPublicOut(BaseModel):
    tracking_id: str
    status: str
    created_at: datetime
    updated_at: datetime
    messages: list[MessageOut]
    attachments: list[AttachmentOut]

    class Config:
        from_attributes = True


class ReportAdminListItem(BaseModel):
    id: int
    tracking_id: str
    status: str
    category_id: int
    company: str | None
    immediate_risk: bool
    is_anonymous: bool
    created_at: datetime
    assigned_to_id: int | None

    class Config:
        from_attributes = True


class ReportAdminDetail(BaseModel):
    id: int
    tracking_id: str
    status: str
    is_anonymous: bool
    reporter_name: str | None
    reporter_email: str | None
    reporter_phone: str | None
    reporter_relation: str | None
    preferred_contact: str | None
    category_id: int
    company: str | None
    branch: str | None
    area: str | None
    incident_date: str | None
    incident_period: str | None
    location: str | None
    description: str
    involved_persons: str | None
    witnesses: str | None
    immediate_risk: bool
    previous_report: bool
    internal_notes: str | None
    assigned_to_id: int | None
    created_at: datetime
    updated_at: datetime
    messages: list[MessageOut]
    attachments: list[AttachmentOut]

    class Config:
        from_attributes = True


class StatusUpdate(BaseModel):
    status: str


class NotesUpdate(BaseModel):
    internal_notes: str


class AssignUpdate(BaseModel):
    assigned_to_id: int | None


class MessageCreate(BaseModel):
    content: str

    @field_validator("content")
    @classmethod
    def content_not_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("El mensaje no puede estar vacio")
        return v
