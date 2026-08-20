from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.shared.base_model import Base


class SenderType:
    REPORTER = "reporter"
    ADMIN = "admin"


class Message(Base):
    __tablename__ = "messages"

    id: Mapped[int] = mapped_column(primary_key=True)
    report_id: Mapped[int] = mapped_column(ForeignKey("reports.id"), nullable=False)
    report: Mapped["Report"] = relationship(back_populates="messages")

    sender_type: Mapped[str] = mapped_column(String(20), nullable=False)
    sender_user_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), nullable=True)

    content: Mapped[str] = mapped_column(Text, nullable=False)

    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    read_at: Mapped[datetime | None] = mapped_column(DateTime, nullable=True)

    attachments: Mapped[list["Attachment"]] = relationship(back_populates="message")
