# FastAPI Backend for Farmer App

This backend replaces Spring Boot and exposes routes compatible with your current mobile app under `/api`.

## Features
- JWT authentication (`/api/auth/register`, `/api/auth/login`)
- Crops CRUD starter (`/api/crops`)
- Marketplace list (`/api/marketplace`)
- Notifications (`/api/notifications`)
- Weather proxy (`/api/weather?city=Delhi`)
- SQLite database for quick local setup

## Setup
1. Open terminal in this folder:
   - `cd fastapi_backend`
2. Create virtual environment:
   - Windows: `python -m venv .venv`
   - Activate: `.venv\Scripts\activate`
3. Install dependencies:
   - `pip install -r requirements.txt`
4. Copy env file:
   - `copy .env.example .env`
5. Run server:
   - `uvicorn app.main:app --reload --port 8000`

## Verify
- Health: `http://localhost:8000/health`
- API docs: `http://localhost:8000/docs`
- Hello flow:
  - Register: `POST /api/auth/register`
  - Login: `POST /api/auth/login`

## Frontend Base URL
Set your React Native API base URL to:
- `http://localhost:8000/api` (web/iOS simulator)
- `http://10.0.2.2:8000/api` (Android emulator)
- `http://<YOUR_PC_IP>:8000/api` (physical device)
