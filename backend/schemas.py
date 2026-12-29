
from pydantic import BaseModel, Field, ConfigDict
from typing import Literal


class DocumentCreate(BaseModel):
    title: str = Field(default="Untitled document", min_length=1, max_length=200)
    content: str = ""


class DocumentUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    content: str | None = None


class ShareCreate(BaseModel):
    email: str
    permission: Literal["viewer", "editor"] = "viewer"


class UserResponse(BaseModel):
    id: int
    name: str
    email: str

    model_config = ConfigDict(from_attributes=True)
