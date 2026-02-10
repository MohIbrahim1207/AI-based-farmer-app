from fastapi import APIRouter, Depends

from ..auth import get_current_user
from ..models import User

router = APIRouter(tags=["notifications"])


@router.get("/notifications")
def get_notifications(current_user: User = Depends(get_current_user)):
    return [
        {"id": 1, "message": f"Welcome back, {current_user.name}!"},
        {"id": 2, "message": "Weather alert: Light rain expected tomorrow."},
        {"id": 3, "message": "Tip: Consider pre-harvest irrigation for wheat this week."},
    ]
