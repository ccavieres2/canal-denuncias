from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address

from app.config import settings
from app.core.database import engine
from app.shared.base_model import Base

import app.domains.canal_denuncias  # noqa: F401  (registers all domain models)

from app.domains.canal_denuncias.auth.route import router as auth_router
from app.domains.canal_denuncias.users.route import router as users_router
from app.domains.canal_denuncias.categories.route import router as categories_router
from app.domains.canal_denuncias.reports.routes.public import router as reports_public_router
from app.domains.canal_denuncias.reports.routes.admin import router as reports_admin_router
from app.domains.canal_denuncias.audit_log.route import router as audit_log_router

Base.metadata.create_all(bind=engine)

limiter = Limiter(key_func=get_remote_address)

app = FastAPI(title="Canal Etico y de Denuncias API", version="0.1.0")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(categories_router)
app.include_router(reports_public_router)
app.include_router(reports_admin_router)
app.include_router(audit_log_router)


@app.get("/api/health")
def health():
    return {"status": "ok"}
