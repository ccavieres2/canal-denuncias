from pydantic import BaseModel


class CategoryOut(BaseModel):
    id: int
    name: str
    description: str
    is_active: bool

    class Config:
        from_attributes = True


class CategoryCreate(BaseModel):
    name: str
    description: str = ""
    is_sensitive: bool = False
