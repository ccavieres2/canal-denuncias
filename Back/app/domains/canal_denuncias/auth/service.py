from datetime import datetime, timedelta

import pyotp
from sqlalchemy.orm import Session

from app.core.security.hashing import verify_secret
from app.core.security.jwt import create_access_token, decode_access_token
from app.domains.canal_denuncias.audit_log.service import log_action
from app.domains.canal_denuncias.users import repository as users_repository
from app.domains.canal_denuncias.users.model import User

from .schema import CurrentUser, LoginRequest

MAX_FAILED_ATTEMPTS = 5
LOCKOUT_MINUTES = 15


class InvalidCredentials(Exception):
    pass


class AccountLocked(Exception):
    pass


def authenticate(db: Session, payload: LoginRequest) -> tuple[User, str | None]:
    """Returns (user, temp_token). temp_token is set when 2FA is required; otherwise call issue_access_token."""
    user = users_repository.get_user_by_email(db, payload.email)
    if user is None or not user.is_active:
        raise InvalidCredentials()

    if user.locked_until and user.locked_until > datetime.utcnow():
        raise AccountLocked()

    if not verify_secret(payload.password, user.hashed_password):
        user.failed_login_attempts += 1
        if user.failed_login_attempts >= MAX_FAILED_ATTEMPTS:
            user.locked_until = datetime.utcnow() + timedelta(minutes=LOCKOUT_MINUTES)
            user.failed_login_attempts = 0
        db.commit()
        log_action(db, "login_failed", "user", user.id, user_id=user.id, user_role=user.role.name)
        raise InvalidCredentials()

    user.failed_login_attempts = 0
    db.commit()

    if user.totp_enabled:
        temp_token = create_access_token({"sub": str(user.id), "scope": "2fa"}, expires_minutes=5)
        return user, temp_token

    user.last_login_at = datetime.utcnow()
    db.commit()
    log_action(db, "login_success", "user", user.id, user_id=user.id, user_role=user.role.name)
    return user, None


def issue_access_token(user: User) -> str:
    return create_access_token({"sub": str(user.id), "scope": "access"})


def verify_2fa(db: Session, temp_token: str, code: str) -> str:
    token_data = decode_access_token(temp_token)
    if token_data is None or token_data.get("scope") != "2fa":
        raise InvalidCredentials()

    user = users_repository.get_user_by_id(db, int(token_data["sub"]))
    if user is None or not user.totp_secret:
        raise InvalidCredentials()

    if not pyotp.TOTP(user.totp_secret).verify(code, valid_window=1):
        raise InvalidCredentials()

    user.last_login_at = datetime.utcnow()
    db.commit()
    log_action(db, "login_success_2fa", "user", user.id, user_id=user.id, user_role=user.role.name)

    return issue_access_token(user)


def current_user_out(user: User) -> CurrentUser:
    return CurrentUser(
        id=user.id, email=user.email, full_name=user.full_name,
        role=user.role.name, totp_enabled=user.totp_enabled,
    )


def start_2fa_setup(db: Session, user: User) -> tuple[str, str]:
    secret = pyotp.random_base32()
    user.totp_secret = secret
    user.totp_enabled = False
    db.commit()
    otpauth_url = pyotp.TOTP(secret).provisioning_uri(name=user.email, issuer_name="Canal de Denuncias")
    return secret, otpauth_url


def enable_2fa(db: Session, user: User, code: str) -> None:
    if not user.totp_secret or not pyotp.TOTP(user.totp_secret).verify(code, valid_window=1):
        raise InvalidCredentials()
    user.totp_enabled = True
    db.commit()
    log_action(db, "2fa_enabled", "user", user.id, user_id=user.id, user_role=user.role.name)
