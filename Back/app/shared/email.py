import logging
import smtplib
from email.message import EmailMessage

from app.config import settings

logger = logging.getLogger("email")


def send_email(to: list[str], subject: str, body: str) -> None:
    """Sends an email via SMTP if configured; otherwise logs it (dev stub)."""
    if not to:
        return

    if not settings.smtp_host:
        logger.info("[EMAIL STUB] to=%s subject=%s body=%s", to, subject, body)
        return

    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = settings.smtp_from
    msg["To"] = ", ".join(to)
    msg.set_content(body)

    with smtplib.SMTP(settings.smtp_host, settings.smtp_port) as server:
        server.starttls()
        if settings.smtp_user:
            server.login(settings.smtp_user, settings.smtp_password)
        server.send_message(msg)
