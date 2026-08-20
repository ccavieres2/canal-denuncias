from sqlalchemy.orm import Session

from app.core.security.hashing import hash_secret
from app.domains.canal_denuncias.audit_log.service import log_action

from . import repository
from .model import RoleName, User
from .schema import InvestigatorOut, UserCreate, UserOut, UserUpdate


def _to_out(u: User) -> UserOut:
    return UserOut(
        id=u.id, email=u.email, full_name=u.full_name, role=u.role.name,
        is_active=u.is_active, totp_enabled=u.totp_enabled, created_at=u.created_at,
    )


def list_all_users(db: Session) -> list[UserOut]:
    return [_to_out(u) for u in repository.list_users(db)]


def list_investigators(db: Session) -> list[InvestigatorOut]:
    """Minimal listing (id + name only) so receptor/supervisor can assign cases without full user management access."""
    return [
        InvestigatorOut(id=u.id, full_name=u.full_name)
        for u in repository.list_users(db)
        if u.role.name == RoleName.INVESTIGADOR and u.is_active
    ]


def create_user(db: Session, payload: UserCreate, actor: User) -> UserOut:
    if repository.get_user_by_email(db, payload.email):
        raise ValueError("El correo ya esta registrado")

    role = repository.get_role_by_name(db, payload.role_name)
    if role is None:
        raise ValueError("Rol invalido")

    user = User(
        email=payload.email,
        full_name=payload.full_name,
        hashed_password=hash_secret(payload.password),
        role_id=role.id,
    )
    user = repository.add_user(db, user)
    log_action(db, "user_created", "user", user.id, user_id=actor.id, user_role=actor.role.name)
    return _to_out(user)


def update_user(db: Session, user_id: int, payload: UserUpdate, actor: User) -> UserOut:
    user = repository.get_user_by_id(db, user_id)
    if user is None:
        raise LookupError("Usuario no encontrado")

    if payload.full_name is not None:
        user.full_name = payload.full_name
    if payload.is_active is not None:
        user.is_active = payload.is_active
    if payload.role_name is not None:
        role = repository.get_role_by_name(db, payload.role_name)
        if role is None:
            raise ValueError("Rol invalido")
        user.role_id = role.id

    user = repository.save_user(db, user)
    log_action(db, "user_updated", "user", user.id, user_id=actor.id, user_role=actor.role.name)
    return _to_out(user)
