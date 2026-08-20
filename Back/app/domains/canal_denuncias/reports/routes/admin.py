from fastapi import APIRouter, Depends, File, HTTPException, Query, Response, UploadFile, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security.permissions import require_roles
from app.domains.canal_denuncias.users.model import User

from ..schema import (
    AssignUpdate,
    MessageCreate,
    MessageOut,
    NotesUpdate,
    ReportAdminDetail,
    ReportAdminListItem,
    StatusUpdate,
)
from ..services import report_service as service

router = APIRouter(prefix="/api/admin/reports", tags=["admin-reports"])


@router.get("", response_model=list[ReportAdminListItem])
def list_admin_reports(
    status_filter: str | None = Query(default=None, alias="status"),
    category_id: int | None = Query(default=None),
    company: str | None = Query(default=None),
    immediate_risk: bool | None = Query(default=None),
    tracking_id: str | None = Query(default=None),
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(*service.VIEW_ROLES)),
):
    filters = {
        "status": status_filter, "category_id": category_id, "company": company,
        "immediate_risk": immediate_risk, "tracking_id": tracking_id,
    }
    return service.list_admin_reports(db, user, filters)


@router.get("/{report_id}", response_model=ReportAdminDetail)
def get_admin_report(
    report_id: int, db: Session = Depends(get_db), user: User = Depends(require_roles(*service.VIEW_ROLES))
):
    try:
        return service.get_admin_report(db, report_id, user)
    except service.ReportNotFound:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Caso no encontrado")
    except service.ReportAccessDenied:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Caso no asignado a este investigador")


@router.patch("/{report_id}/status", response_model=ReportAdminDetail)
def update_status(
    report_id: int,
    payload: StatusUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(*service.MANAGE_ROLES)),
):
    try:
        return service.update_status(db, report_id, payload.status, user)
    except service.ReportNotFound:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Caso no encontrado")
    except service.ReportAccessDenied:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Caso no asignado a este investigador")
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.patch("/{report_id}/notes", response_model=ReportAdminDetail)
def update_notes(
    report_id: int,
    payload: NotesUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(*service.MANAGE_ROLES)),
):
    try:
        return service.update_notes(db, report_id, payload, user)
    except service.ReportNotFound:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Caso no encontrado")
    except service.ReportAccessDenied:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Caso no asignado a este investigador")


@router.patch("/{report_id}/assign", response_model=ReportAdminDetail)
def assign_report(
    report_id: int,
    payload: AssignUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(*service.ASSIGN_ROLES)),
):
    try:
        return service.assign_report(db, report_id, payload.assigned_to_id, user)
    except service.ReportNotFound:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Caso no encontrado")


@router.post("/{report_id}/messages", response_model=MessageOut)
def send_admin_message(
    report_id: int,
    payload: MessageCreate,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(*service.MANAGE_ROLES)),
):
    try:
        return service.add_admin_message(db, report_id, payload, user)
    except service.ReportNotFound:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Caso no encontrado")
    except service.ReportAccessDenied:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Caso no asignado a este investigador")


@router.post("/{report_id}/attachments")
def upload_admin_attachment(
    report_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(*service.MANAGE_ROLES)),
):
    content = file.file.read()
    try:
        attachment = service.upload_admin_attachment(
            db, report_id, user, file.filename or "archivo", file.content_type or "application/octet-stream", content
        )
    except service.ReportNotFound:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Caso no encontrado")
    except service.ReportAccessDenied:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Caso no asignado a este investigador")
    except service.FileTooLarge:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="Archivo demasiado grande")
    except service.FileTypeNotAllowed:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Tipo de archivo no permitido")
    return {"id": attachment.id, "original_filename": attachment.original_filename}


@router.get("/{report_id}/attachments/{attachment_id}/download")
def download_attachment(
    report_id: int,
    attachment_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(require_roles(*service.VIEW_ROLES)),
):
    try:
        content, attachment = service.get_admin_attachment_content(db, report_id, attachment_id, user)
    except service.ReportNotFound:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Caso no encontrado")
    except service.ReportAccessDenied:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Caso no asignado a este investigador")
    except service.AttachmentNotFound:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Archivo no encontrado")
    return Response(
        content=content,
        media_type=attachment.content_type,
        headers={"Content-Disposition": f'attachment; filename="{attachment.original_filename}"'},
    )
