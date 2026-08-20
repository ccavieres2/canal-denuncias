from fastapi import APIRouter, Depends, HTTPException, Request, status
from slowapi import Limiter
from slowapi.util import get_remote_address
from sqlalchemy.orm import Session

from app.config import settings
from app.core.database import get_db
from app.core.security.permissions import get_current_user
from app.domains.canal_denuncias.users.model import User

from . import service
from .schema import (
    CurrentUser,
    Enable2FARequest,
    LoginRequest,
    LoginResponse,
    Setup2FAResponse,
    TokenResponse,
    Verify2FARequest,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])
limiter = Limiter(key_func=get_remote_address)


@router.post("/login", response_model=LoginResponse)
@limiter.limit(settings.rate_limit_login)
def login(request: Request, payload: LoginRequest, db: Session = Depends(get_db)):
    try:
        user, temp_token = service.authenticate(db, payload)
    except service.AccountLocked:
        raise HTTPException(
            status_code=status.HTTP_423_LOCKED, detail="Cuenta bloqueada temporalmente por intentos fallidos"
        )
    except service.InvalidCredentials:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Credenciales invalidas")

    if temp_token:
        return LoginResponse(requires_2fa=True, temp_token=temp_token)

    return LoginResponse(requires_2fa=False, access_token=service.issue_access_token(user))


@router.post("/verify-2fa", response_model=TokenResponse)
@limiter.limit(settings.rate_limit_login)
def verify_2fa(request: Request, payload: Verify2FARequest, db: Session = Depends(get_db)):
    try:
        access_token = service.verify_2fa(db, payload.temp_token, payload.code)
    except service.InvalidCredentials:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Codigo 2FA invalido o token expirado")
    return TokenResponse(access_token=access_token)


@router.get("/me", response_model=CurrentUser)
def me(user: User = Depends(get_current_user)):
    return service.current_user_out(user)


@router.post("/2fa/setup", response_model=Setup2FAResponse)
def setup_2fa(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    secret, otpauth_url = service.start_2fa_setup(db, user)
    return Setup2FAResponse(secret=secret, otpauth_url=otpauth_url)


@router.post("/2fa/enable")
def enable_2fa(
    payload: Enable2FARequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    try:
        service.enable_2fa(db, user, payload.code)
    except service.InvalidCredentials:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Codigo invalido")
    return {"detail": "2FA habilitado correctamente"}
