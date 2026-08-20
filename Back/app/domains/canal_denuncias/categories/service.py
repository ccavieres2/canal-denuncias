from sqlalchemy.orm import Session

from . import repository
from .model import Category
from .schema import CategoryCreate


def list_active_categories(db: Session) -> list[Category]:
    return repository.list_active(db)


def create_category(db: Session, payload: CategoryCreate) -> Category:
    category = Category(name=payload.name, description=payload.description, is_sensitive=payload.is_sensitive)
    return repository.add_category(db, category)
