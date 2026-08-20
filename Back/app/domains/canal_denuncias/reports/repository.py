from sqlalchemy.orm import Session

from .models.attachment import Attachment
from .models.message import Message
from .models.report import Report


def add_report(db: Session, report: Report) -> Report:
    db.add(report)
    db.commit()
    db.refresh(report)
    return report


def get_report_by_tracking_id(db: Session, tracking_id: str) -> Report | None:
    return db.query(Report).filter(
        Report.tracking_id == tracking_id, Report.deleted_at.is_(None)
    ).first()


def get_report_by_id(db: Session, report_id: int) -> Report | None:
    return db.query(Report).filter(Report.id == report_id, Report.deleted_at.is_(None)).first()


def list_reports(db: Session) -> list[Report]:
    return db.query(Report).filter(Report.deleted_at.is_(None)).order_by(Report.created_at.desc()).all()


def save_report(db: Session, report: Report) -> Report:
    db.commit()
    db.refresh(report)
    return report


def add_message(db: Session, message: Message) -> Message:
    db.add(message)
    db.commit()
    db.refresh(message)
    return message


def add_attachment(db: Session, attachment: Attachment) -> Attachment:
    db.add(attachment)
    db.commit()
    db.refresh(attachment)
    return attachment


def get_attachment(db: Session, report_id: int, attachment_id: int) -> Attachment | None:
    return db.query(Attachment).filter(
        Attachment.id == attachment_id, Attachment.report_id == report_id, Attachment.deleted_at.is_(None)
    ).first()
