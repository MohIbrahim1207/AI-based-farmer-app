# Farmer Assistance Mobile App

## Getting Started

### Prerequisites
- Node.js & npm
- Expo CLI (`npm install -g expo-cli`)
- Android/iOS emulator or device

### Install Dependencies
```
npm install
```

### Run the App
```
npm start
```

### Folder Structure
- `src/screens` — App screens (Login, Register, Dashboard, etc.)
- `src/components` — Reusable UI components
- `src/navigation` — Navigation setup
- `src/services` — API and network logic
- `src/utils` — Utility functions (auth, etc.)

### API Configuration
- Update the base URL in `src/services/api.ts` to match your backend.

### Features
- Authentication (JWT)
- Dashboard, Crops, Marketplace, Profile tabs
- Modular, clean code structure

---

## Backend (Spring Boot)
- Expects endpoints like `/auth/login`, `/auth/register`, `/crops`, `/marketplace`, etc.
- JWT authentication required for protected routes.

---

## Notes
- This project is a work in progress. Extend features as needed!
