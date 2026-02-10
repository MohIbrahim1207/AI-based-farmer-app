from typing import List

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import Crop, User
from ..schemas import CropCreate, CropResponse

router = APIRouter(tags=["crops"])


@router.get("/crops", response_model=List[CropResponse])
def list_crops(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Crop).filter(Crop.owner_id == current_user.id).all()


@router.post("/crops", response_model=CropResponse, status_code=status.HTTP_201_CREATED)
def create_crop(
    payload: CropCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    crop = Crop(**payload.model_dump(), owner_id=current_user.id)
    db.add(crop)
    db.commit()
    db.refresh(crop)
    return crop
