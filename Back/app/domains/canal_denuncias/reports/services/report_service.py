import string

from sqlalchemy.orm import Session

from app.config import settings
from app.core.security.hashing import hash_secret, verify_secret
from app.core.security.jwt import create_access_token, decode_access_token
from app.domains.canal_denuncias.audit_log.service import log_action
from app.domains.canal_denuncias.categories import repository as categories_repository
from app.domains.canal_denuncias.users.model import RoleName, User
from app.shared.email import send_email
from app.shared.utils import generate_random_code

from .. import repository
from ..models.attachment import Attachment
from ..models.message import Message, SenderType
from ..models.report import Report, ReportStatus
from ..schema import MessageCreate, NotesUpdate, ReportCreate
from . import attachment_service

CASE_TOKEN_EXPIRE_MINUTES = 20

VIEW_ROLES = (RoleName.RECEPTOR, RoleName.SUPERVISOR, RoleName.INVESTIGADOR)
MANAGE_ROLES = (RoleName.RECEPTOR, RoleName.SUPERVISOR, RoleName.INVESTIGADOR)
ASSIGN_ROLES = (RoleName.RECEPTOR, RoleName.SUPERVISOR)


class ReportNotFound(Exception):
    pass


class ReportAccessDenied(Exception):
    pass


class InvalidCaseCredentials(Exception):
    pass


class FileTooLarge(Exception):
    pass


class FileTypeNotAllowed(Exception):
    pass


class AttachmentNotFound(Exception):
    pass


def _generate_tracking_id() -> str:
    return f"CD-{generate_random_code(4)}-{generate_random_code(4)}"


def _generate_access_key() -> str:
    return generate_random_code(16, alphabet=string.ascii_letters + string.digits)


def _send_sensitive_alert() -> None:
    send_email(
        to=settings.alert_recipients_list,
        subject="Nueva denuncia recibida",
        body="Se recibio una nueva denuncia. Ingrese al sistema seguro para revisarla.",
    )


def submit_report(db: Session, payload: ReportCreate) -> tuple[Report, str]:
    category = categories_repository.get_category_by_id(db, payload.category_id)
    if category is None:
        raise ValueError("Categoria invalida")

    tracking_id = _generate_tracking_id()
    access_key = _generate_access_key()

    report = Report(
        tracking_id=tracking_id,
        access_key_hash=hash_secret(access_key),
        is_anonymous=payload.is_anonymous,
        reporter_name=None if payload.is_anonymous else payload.reporter_name,
        reporter_email=None if payload.is_anonymous else payload.reporter_email,
        reporter_phone=None if payload.is_anonymous else payload.reporter_phone,
        reporter_relation=None if payload.is_anonymous else payload.reporter_relation,
        preferred_contact=None if payload.is_anonymous else payload.preferred_contact,
        category_id=payload.category_id,
        company=payload.company,
        branch=payload.branch,
        area=payload.area,
        incident_date=payload.incident_date,
        incident_period=payload.incident_period,
        location=payload.location,
        description=payload.description,
        involved_persons=payload.involved_persons,
        witnesses=payload.witnesses,
        immediate_risk=payload.immediate_risk,
        previous_report=payload.previous_report,
    )
    report = repository.add_report(db, report)
    log_action(db, "report_created", "report", report.id)

    if payload.immediate_risk or category.is_sensitive:
        _send_sensitive_alert()

    return report, access_key


def issue_case_token(report: Report) -> str:
    return create_access_token(
        {"sub": report.tracking_id, "report_id": report.id, "scope": "case"},
        expires_minutes=CASE_TOKEN_EXPIRE_MINUTES,
    )


def access_case(db: Session, tracking_id: str, access_key: str) -> str:
    report = repository.get_report_by_tracking_id(db, tracking_id)
    if report is None or not verify_secret(access_key, report.access_key_hash):
        raise InvalidCaseCredentials()

    log_action(db, "case_access", "report", report.id)
    return issue_case_token(report)


def get_report_from_case_token(db: Session, token: str) -> Report:
    data = decode_access_token(token)
    if data is None or data.get("scope") != "case":
        raise InvalidCaseCredentials()

    report = repository.get_report_by_id(db, int(data["report_id"]))
    if report is None:
        raise InvalidCaseCredentials()
    return report


def add_reporter_message(db: Session, report: Report, payload: MessageCreate) -> Message:
    message = Message(report_id=report.id, sender_type=SenderType.REPORTER, content=payload.content)
    message = repository.add_message(db, message)
    log_action(db, "reporter_message_sent", "report", report.id)
    return message


def _check_case_access(report: Report, user: User) -> None:
    if user.role.name == RoleName.INVESTIGADOR and report.assigned_to_id != user.id:
        raise ReportAccessDenied()


def get_admin_report(db: Session, report_id: int, user: User) -> Report:
    report = repository.get_report_by_id(db, report_id)
    if report is None:
        raise ReportNotFound()
    _check_case_access(report, user)
    return report


def list_admin_reports(db: Session, user: User, filters: dict) -> list[Report]:
    reports = repository.list_reports(db)

    if user.role.name == RoleName.INVESTIGADOR:
        reports = [r for r in reports if r.assigned_to_id == user.id]

    status_filter = filters.get("status")
    category_id = filters.get("category_id")
    company = filters.get("company")
    immediate_risk = filters.get("immediate_risk")
    tracking_id = filters.get("tracking_id")

    if status_filter:
        reports = [r for r in reports if r.status == status_filter]
    if category_id:
        reports = [r for r in reports if r.category_id == category_id]
    if company:
        reports = [r for r in reports if (r.company or "").lower() == company.lower()]
    if immediate_risk is not None:
        reports = [r for r in reports if r.immediate_risk == immediate_risk]
    if tracking_id:
        reports = [r for r in reports if tracking_id.lower() in r.tracking_id.lower()]

    return reports


def update_status(db: Session, report_id: int, new_status: str, user: User) -> Report:
    if new_status not in ReportStatus.ALL:
        raise ValueError("Estado invalido")
    report = get_admin_report(db, report_id, user)
    report.status = new_status
    report = repository.save_report(db, report)
    log_action(
        db, "status_changed", "report", report.id,
        user_id=user.id, user_role=user.role.name, details=f"new_status={new_status}",
    )
    return report


def update_notes(db: Session, report_id: int, payload: NotesUpdate, user: User) -> Report:
    report = get_admin_report(db, report_id, user)
    report.internal_notes = payload.internal_notes
    report = repository.save_report(db, report)
    log_action(db, "internal_notes_updated", "report", report.id, user_id=user.id, user_role=user.role.name)
    return report


def assign_report(db: Session, report_id: int, assigned_to_id: int | None, user: User) -> Report:
    report = repository.get_report_by_id(db, report_id)
    if report is None:
        raise ReportNotFound()
    report.assigned_to_id = assigned_to_id
    report = repository.save_report(db, report)
    log_action(
        db, "report_assigned", "report", report.id,
        user_id=user.id, user_role=user.role.name, details=f"assigned_to={assigned_to_id}",
    )
    return report


def add_admin_message(db: Session, report_id: int, payload: MessageCreate, user: User) -> Message:
    report = get_admin_report(db, report_id, user)
    message = Message(
        report_id=report.id, sender_type=SenderType.ADMIN, sender_user_id=user.id, content=payload.content
    )
    message = repository.add_message(db, message)
    log_action(db, "admin_message_sent", "report", report.id, user_id=user.id, user_role=user.role.name)
    return message


def _store_attachment(
    db: Session, report: Report, filename: str, content_type: str, content: bytes, uploaded_by_type: str
) -> Attachment:
    if len(content) > attachment_service.max_upload_size_bytes():
        raise FileTooLarge()
    if not attachment_service.is_allowed_file(filename, content_type):
        raise FileTypeNotAllowed()

    clean_content = attachment_service.strip_exif_if_image(content, content_type)
    stored_filename, _ = attachment_service.save_file(clean_content, filename)

    attachment = Attachment(
        report_id=report.id,
        stored_filename=stored_filename,
        original_filename=filename,
        content_type=content_type,
        size_bytes=len(clean_content),
        uploaded_by_type=uploaded_by_type,
    )
    return repository.add_attachment(db, attachment)


def upload_reporter_attachment(db: Session, report: Report, filename: str, content_type: str, content: bytes) -> Attachment:
    attachment = _store_attachment(db, report, filename, content_type, content, "reporter")
    log_action(db, "attachment_uploaded", "report", report.id, details=f"by=reporter file={attachment.id}")
    return attachment


def upload_admin_attachment(
    db: Session, report_id: int, user: User, filename: str, content_type: str, content: bytes
) -> Attachment:
    report = get_admin_report(db, report_id, user)
    attachment = _store_attachment(db, report, filename, content_type, content, "admin")
    log_action(db, "attachment_uploaded", "report", report.id, user_id=user.id, user_role=user.role.name)
    return attachment


def get_reporter_attachment_content(db: Session, report: Report, attachment_id: int) -> tuple[bytes, Attachment]:
    attachment = repository.get_attachment(db, report.id, attachment_id)
    if attachment is None:
        raise AttachmentNotFound()
    content = attachment_service.read_file(attachment.stored_filename)
    log_action(db, "attachment_downloaded", "report", report.id, details="by=reporter")
    return content, attachment


def get_admin_attachment_content(db: Session, report_id: int, attachment_id: int, user: User) -> tuple[bytes, Attachment]:
    report = get_admin_report(db, report_id, user)
    attachment = repository.get_attachment(db, report.id, attachment_id)
    if attachment is None:
        raise AttachmentNotFound()
    content = attachment_service.read_file(attachment.stored_filename)
    log_action(db, "attachment_downloaded", "report", report.id, user_id=user.id, user_role=user.role.name)
    return content, attachment
