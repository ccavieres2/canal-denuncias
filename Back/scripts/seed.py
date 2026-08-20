"""Seeds roles, initial test users, and base categories.

Run from Back/: python scripts/seed.py
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import app.domains.canal_denuncias  # noqa: F401  (registers all domain models)
from app.core.database import SessionLocal, engine
from app.core.security.hashing import hash_secret
from app.domains.canal_denuncias.categories.model import Category
from app.domains.canal_denuncias.users.model import Role, RoleName, User
from app.shared.base_model import Base

Base.metadata.create_all(bind=engine)

ROLE_DESCRIPTIONS = {
    RoleName.ADMIN_TECNICO: "Administra el sistema y usuarios; no accede al contenido de denuncias",
    RoleName.RECEPTOR: "Revisa casos nuevos y los deriva/asigna",
    RoleName.INVESTIGADOR: "Accede solo a los casos asignados",
    RoleName.SUPERVISOR: "Revisa casos y estadisticas generales",
    RoleName.AUDITOR: "Acceso de solo lectura a trazabilidad y logs",
}

DEFAULT_CATEGORIES = [
    ("Acoso laboral", True),
    ("Acoso sexual", True),
    ("Fraude / Corrupcion", False),
    ("Conflicto de interes", False),
    ("Discriminacion", True),
    ("Incumplimiento normativo", False),
    ("Seguridad y salud ocupacional", False),
    ("Otro", False),
]


def run():
    db = SessionLocal()
    try:
        for name, description in ROLE_DESCRIPTIONS.items():
            if not db.query(Role).filter(Role.name == name).first():
                db.add(Role(name=name, description=description))
        db.commit()

        for name, is_sensitive in DEFAULT_CATEGORIES:
            if not db.query(Category).filter(Category.name == name).first():
                db.add(Category(name=name, is_sensitive=is_sensitive))
        db.commit()

        test_users = [
            ("admin@canal-denuncias.local", "Administrador Tecnico", RoleName.ADMIN_TECNICO),
            ("receptor@canal-denuncias.local", "Receptora del Canal", RoleName.RECEPTOR),
            ("investigador@canal-denuncias.local", "Investigador de Casos", RoleName.INVESTIGADOR),
            ("supervisor@canal-denuncias.local", "Supervisora General", RoleName.SUPERVISOR),
            ("auditor@canal-denuncias.local", "Auditor de Trazabilidad", RoleName.AUDITOR),
        ]
        test_password = "Prueba123!"

        for email, full_name, role_name in test_users:
            if not db.query(User).filter(User.email == email).first():
                role = db.query(Role).filter(Role.name == role_name).first()
                db.add(User(
                    email=email,
                    full_name=full_name,
                    hashed_password=hash_secret(test_password),
                    role_id=role.id,
                ))
        db.commit()

        print("Seed completo. Cuentas de prueba (misma clave para todas: Prueba123!):")
        for email, _, role_name in test_users:
            print(f"  - {email}  [{role_name}]")
    finally:
        db.close()


if __name__ == "__main__":
    run()
