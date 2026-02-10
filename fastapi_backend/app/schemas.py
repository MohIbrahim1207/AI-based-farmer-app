from pydantic import BaseModel, EmailStr


class RegisterRequest(BaseModel):
    name: str
    email: EmailStr
    password: str


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    token: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: EmailStr

    class Config:
        from_attributes = True


class CropCreate(BaseModel):
    name: str
    quantity: float = 0
    unit: str = "kg"
    is_ready: bool = False


class CropResponse(CropCreate):
    id: int
    owner_id: int

    class Config:
        from_attributes = True


class MarketItemResponse(BaseModel):
    id: int
    crop_name: str
    price_per_quintal: float
    market: str

    class Config:
        from_attributes = True
