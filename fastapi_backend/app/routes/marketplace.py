from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import MarketItem
from ..schemas import MarketItemResponse

router = APIRouter(tags=["marketplace"])


@router.get("/marketplace", response_model=List[MarketItemResponse])
def list_market_items(db: Session = Depends(get_db)):
    return db.query(MarketItem).all()
