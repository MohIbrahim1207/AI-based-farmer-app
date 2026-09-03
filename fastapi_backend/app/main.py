from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, SessionLocal, engine
from .models import MarketItem, User, Crop
from .routes import auth, crops, marketplace, notifications, weather
from .auth import hash_password

app = FastAPI(title="Farmer App API", version="1.0.0")

origins = [
    "http://localhost:8081",
    "http://127.0.0.1:8081",
    "http://localhost:8000",
    "http://127.0.0.1:8000",
    "http://localhost:19006",
    "http://127.0.0.1:19006",
    "http://localhost:8082",
    "http://127.0.0.1:8082",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"http://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    return {"status": "ok"}


app.include_router(auth.router, prefix="/api")
app.include_router(crops.router, prefix="/api")
app.include_router(marketplace.router, prefix="/api")
app.include_router(weather.router, prefix="/api")
app.include_router(notifications.router, prefix="/api")


@app.on_event("startup")
def startup_event() -> None:
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        # Seed marketplace with sample rows for first run.
        if db.query(MarketItem).count() == 0:
            db.add_all(
                [
                    MarketItem(crop_name="Wheat", price_per_quintal=2450, market="Delhi Mandi"),
                    MarketItem(crop_name="Rice", price_per_quintal=2780, market="Punjab Market"),
                    MarketItem(crop_name="Maize", price_per_quintal=2125, market="UP Agri Hub"),
                ]
            )
            db.commit()

        # Seed test user and crops
        if db.query(User).count() == 0:
            test_user = User(
                name="Farmer John",
                email="farmer@example.com",
                password_hash=hash_password("password123")
            )
            db.add(test_user)
            db.commit()
            db.refresh(test_user)

            db.add_all(
                [
                    Crop(name="Wheat", quantity=500.0, unit="kg", is_ready=True, owner_id=test_user.id),
                    Crop(name="Rice", quantity=1200.0, unit="kg", is_ready=False, owner_id=test_user.id),
                    Crop(name="Corn", quantity=350.0, unit="kg", is_ready=True, owner_id=test_user.id),
                ]
            )
            db.commit()
    finally:
        db.close()
