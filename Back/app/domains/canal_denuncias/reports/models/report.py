from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.shared.base_model import Base


class ReportStatus:
    RECIBIDA = "recibida"
    EN_EVALUACION = "en_evaluacion"
    EN_INVESTIGACION = "en_investigacion"
    ANTECEDENTES_SOLICITADOS = "antecedentes_solicitados"
    INVESTIGACION_FINALIZADA = "investigacion_finalizada"
    CERRADA = "cerrada"

    ALL = [
        RECIBIDA,
        EN_EVALUACION,
        EN_INVESTIGACION,
        ANTECEDENTES_SOLICITADOS,
        INVESTIGACION_FINALIZADA,
        CERRADA,
    ]


class Report(Base):
    __tablename__ = "reports"

    id: Mapped[int] = mapped_column(primary_key=True)
    tracking_id: Mapped[str] = mapped_column(String(32), unique=True, nullable=False, index=True)
    access_key_hash: Mapped[str] = mapped_column(String(255), nullable=False)

    is_anonymous: Mapped[bool] = mapped_column(Boolean, default=True)
    reporter_name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    reporter_email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    reporter_phone: Mapped[str | None] = mapped_column(String(50), nullable=True)
    reporter_relation: Mapped[str | None] = mapped_column(String(150), nullable=True)
    preferred_contact: Mapped[str | None] = mapped_column(String(50), nullable=True)

    category_id: Mapped[int] = mapped_column(ForeignKey("categories.id"), nullable=False)
    category: Mapped["Category"] = relationship(back_populates="reports")

    company: Mapped[str | None] = mapped_column(String(255), nullable=True)
    branch: Mapped[str | None] = mapped_column(String(255), nullable=True)
    area: Mapped[str | None] = mapped_column(String(255), nullable=True)

    incident_date: Mapped[str | None] = mapped_column(String(100), nullable=True)
    incident_period: Mapped[str | None] = mapped_column(String(100), nullable=True)
    location: Mapped[str | None] = mapped_column(String(255), nullable=True)

    description: Mapped[str] = mapped_column(Text, nullable=False)
    involved_persons: Mapped[str | None] = mapped_column(Text, nullable=True)
    witnesses: Mapped[str | None] = mapped_column(Text, nullable=True)
    immediate_risk: Mapped[bool] = mapped_column(Boolean, default=False)
    previous_report: Mapped[bool] = mapped_column(Boolean, default=False)

    status: Mapped[str] = mapped_column(String(50), default=ReportStatus.RECIBIDA)

    assigned_to_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)
    assigned_to: Mapped["User | None"] = relationship(
        back_populates="assigned_reports", foreign_keys=[assigned_to_id]
    )

    internal_notes: Mapped[str | None] = mapped_column(Text, nullable=True)

    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    messages: Mapped[list["Message"]] = relationship(
        back_populates="report", cascade="all, delete-orphan"
    )
    attachments: Mapped[list["Attachment"]] = relationship(
        back_populates="report", cascade="all, delete-orphan"
    )
