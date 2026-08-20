from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///./canal_denuncias.db"
    secret_key: str = "dev-secret-change-me"
    access_token_expire_minutes: int = 30
    algorithm: str = "HS256"

    storage_dir: str = "./storage/attachments"
    max_upload_size_mb: int = 25
    frontend_origin: str = "http://localhost:5173"

    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: str = ""
    smtp_from: str = "no-reply@canal-denuncias.local"
    alert_recipients: str = ""

    rate_limit_report_create: str = "5/minute"
    rate_limit_case_lookup: str = "10/minute"
    rate_limit_login: str = "10/minute"

    @property
    def alert_recipients_list(self) -> list[str]:
        return [e.strip() for e in self.alert_recipients.split(",") if e.strip()]


settings = Settings()
