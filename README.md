# Farmer Assistance Mobile App

A full‑stack mobile app for farmers with a React Native (Expo) frontend and a FastAPI backend!

## Prerequisites
- Node.js & npm (for frontend)
- Python 3.8+ (for backend)
- Expo Go app on your phone, or an iOS/Android emulator (optional; web mode is also available)

---

## Setup Backend (FastAPI)

1. Navigate to the backend directory in your terminal:
    ```bash
    cd fastapi_backend
    ```

2. Create a Python virtual environment and activate it:
    - **Windows PowerShell:**
      ```powershell
      python -m venv .venv
      .venv\Scripts\Activate.ps1
      ```
    - **Windows Command Prompt (CMD):**
      ```cmd
      python -m venv .venv
      .venv\Scripts\activate.bat
      ```
    - **macOS / Linux:**
      ```bash
      python3 -m venv .venv
      source .venv/bin/activate
      ```

3. Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```

4. Create a `.env` file (we've already created one for you, but verify it exists):
    ```env
    SECRET_KEY=dev_secret_change_me
    ACCESS_TOKEN_EXPIRE_MINUTES=60
    DATABASE_URL=sqlite:///./farmer.db
    OPENWEATHER_API_KEY=
    ```

5. Run the FastAPI backend server:
    ```bash
    uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
    ```

    The backend will start at `http://localhost:8000`; you can visit the auto‑generated docs at `http://localhost:8000/docs`.

---

## Setup Frontend (Expo / React Native)

1. Open a new terminal window (keep the backend running in the first one!).

2. In the project root directory, install npm dependencies (we already did this, but run it to confirm):
    ```bash
    npm install
    ```

3. The frontend is already configured to connect to the local backend via `EXPO_PUBLIC_API_URL=http://localhost:8000/api` (in `.env` in the project root).

4. Start the Expo frontend:
    - To start the web version (easiest):
      ```bash
      npm run web
      ```
    - To start the full Expo server with Android/iOS options:
      ```bash
      npm start
      ```

---

## Test Login Credentials
The backend automatically seeds a test user on first run:
- **Email:** farmer@example.com
- **Password:** password123

---

## Folder Structure
- `app/` — Expo Router screens and layouts
  - `(auth)/` — Authentication screens (Login, Register)
  - `(tabs)/` — Main app tabs (Home, Crops, Market, Explore, Tips, Weather)
- `components/` — Reusable React Native UI components
- `src/services/` — API client and network services
- `src/utils/` — Utility functions
- `constants/` — Theme/color constants
- `fastapi_backend/` — FastAPI backend
  - `app/` — Backend source code
    - `routes/` — API endpoints (auth, crops, marketplace, notifications, weather)
    - `models.py` — Database models
    - `schemas.py` — Pydantic request/response models
    - `auth.py` — JWT authentication logic
  - `migrations/` — Alembic database migrations

---

## Features
- User authentication (register/login) with JWT tokens
- Crop management (add/view your crops)
- Live market prices
- Weather forecasts (add your OpenWeatherMap API key in `fastapi_backend/.env` if you want real weather data!)
- AI crop diagnostics (demo mode)
- Farming tips and advisories
- Farm notifications

---

## Notes
- This app is fully functional and ready to use!
- The backend uses SQLite by default, so no extra database setup is needed.
- If you'd like real weather data, sign up for a free API key at https://openweathermap.org/api and add it to `fastapi_backend/.env` as `OPENWEATHER_API_KEY=your_key_here`.

