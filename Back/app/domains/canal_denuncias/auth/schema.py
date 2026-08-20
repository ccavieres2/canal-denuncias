from pydantic import BaseModel, field_validator

from app.shared.utils import is_valid_email


class LoginRequest(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        if not is_valid_email(v):
            raise ValueError("Correo invalido")
        return v


class LoginResponse(BaseModel):
    requires_2fa: bool
    temp_token: str | None = None
    access_token: str | None = None
    token_type: str = "bearer"


class Verify2FARequest(BaseModel):
    temp_token: str
    code: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class Setup2FAResponse(BaseModel):
    secret: str
    otpauth_url: str


class Enable2FARequest(BaseModel):
    code: str


class CurrentUser(BaseModel):
    id: int
    email: str
    full_name: str
    role: str
    totp_enabled: bool

    class Config:
        from_attributes = True
