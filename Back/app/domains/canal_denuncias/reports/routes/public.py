from fastapi import APIRouter, Depends, File, Header, HTTPException, Request, Response, UploadFile, status
from slowapi import Limiter
from slowapi.util import get_remote_address
from sqlalchemy.orm import Session

from app.config import settings
from app.core.database import get_db

from ..models.report import Report
from ..schema import (
    MessageCreate,
    MessageOut,
    ReportCreate,
    ReportCreateResponse,
    ReportLookupRequest,
    ReportPublicOut,
)
from ..services import report_service as service

router = APIRouter(prefix="/api/public/reports", tags=["public-reports"])
limiter = Limiter(key_func=get_remote_address)


@router.post("", response_model=ReportCreateResponse, status_code=status.HTTP_201_CREATED)
@limiter.limit(settings.rate_limit_report_create)
def submit_report(request: Request, payload: ReportCreate, db: Session = Depends(get_db)):
    try:
        report, access_key = service.submit_report(db, payload)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    return ReportCreateResponse(tracking_id=report.tracking_id, access_key=access_key)


def _get_case_report(
    authorization: str | None = Header(default=None), db: Session = Depends(get_db)
) -> Report:
    invalid = HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Sesion de buzon invalida")
    if not authorization or not authorization.startswith("Bearer "):
        raise invalid

    token = authorization.removeprefix("Bearer ")
    try:
        return service.get_report_from_case_token(db, token)
    except service.InvalidCaseCredentials:
        raise invalid


@router.post("/access")
@limiter.limit(settings.rate_limit_case_lookup)
def access_case(request: Request, payload: ReportLookupRequest, db: Session = Depends(get_db)):
    try:
        case_token = service.access_case(db, payload.tracking_id, payload.access_key)
    except service.InvalidCaseCredentials:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Numero de caso o clave invalidos")
    return {"case_token": case_token, "expires_in_minutes": service.CASE_TOKEN_EXPIRE_MINUTES}


@router.get("/me", response_model=ReportPublicOut)
def get_my_case(report: Report = Depends(_get_case_report)):
    return report


@router.post("/me/messages", response_model=MessageOut)
def send_message(
    payload: MessageCreate, db: Session = Depends(get_db), report: Report = Depends(_get_case_report)
):
    return service.add_reporter_message(db, report, payload)


@router.post("/me/attachments")
def upload_attachment(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    report: Report = Depends(_get_case_report),
):
    content = file.file.read()
    try:
        attachment = service.upload_reporter_attachment(
            db, report, file.filename or "archivo", file.content_type or "application/octet-stream", content
        )
    except service.FileTooLarge:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="Archivo demasiado grande")
    except service.FileTypeNotAllowed:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Tipo de archivo no permitido")
    return {"id": attachment.id, "original_filename": attachment.original_filename}


@router.get("/me/attachments/{attachment_id}/download")
def download_my_attachment(
    attachment_id: int, db: Session = Depends(get_db), report: Report = Depends(_get_case_report)
):
    try:
        content, attachment = service.get_reporter_attachment_content(db, report, attachment_id)
    except service.AttachmentNotFound:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Archivo no encontrado")
    return Response(
        content=content,
        media_type=attachment.content_type,
        headers={"Content-Disposition": f'attachment; filename="{attachment.original_filename}"'},
    )
