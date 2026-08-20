from sqlalchemy.orm import Session

from .model import Category


def list_active(db: Session) -> list[Category]:
    return db.query(Category).filter(Category.is_active.is_(True)).all()


def get_category_by_id(db: Session, category_id: int) -> Category | None:
    return db.query(Category).filter(Category.id == category_id).first()


def add_category(db: Session, category: Category) -> Category:
    db.add(category)
    db.commit()
    db.refresh(category)
    return category
