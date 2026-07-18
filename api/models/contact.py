from pydantic import BaseModel, EmailStr, Field


class ContactPayload(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    email: EmailStr
    msg: str = Field(..., min_length=1, max_length=500)
    website: str = ""  # honeypot — must be empty


class ContactResponse(BaseModel):
    ok: bool = True
