"""Importing this package registers every SQLAlchemy model in the canal_denuncias domain
so relationships declared by string name (e.g. relationship("Report")) resolve correctly,
regardless of which module is imported first.
"""
from app.domains.canal_denuncias.users import model as _users_model  # noqa: F401
from app.domains.canal_denuncias.categories import model as _categories_model  # noqa: F401
from app.domains.canal_denuncias.reports.models import report as _report_model  # noqa: F401
from app.domains.canal_denuncias.reports.models import message as _message_model  # noqa: F401
from app.domains.canal_denuncias.reports.models import attachment as _attachment_model  # noqa: F401
from app.domains.canal_denuncias.audit_log import model as _audit_log_model  # noqa: F401
