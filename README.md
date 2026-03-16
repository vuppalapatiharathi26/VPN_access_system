# VPN Access System

A full-stack VPN access request workflow with:
- `backend`: FastAPI + MongoDB
- `frontend`: React + TypeScript + Vite

Users can register/login and submit VPN access requests.  
Admins can review all requests and approve/reject them with comments.


## Prerequisites

- Python 3.10+
- Node.js 18+ and npm
- MongoDB running locally (`mongodb://localhost:27017`)

## Backend Setup (FastAPI)

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

If you get missing-package errors, install:

```bash
pip install motor pydantic-settings argon2-cffi
```

Create `backend/.env`:

```env
MONGODB_URL=mongodb://localhost:27017
DATABASE_NAME=vpn_system
SECRET_KEY=change-this-secret-key
ADMIN_EMAIL=admin@company.com
ADMIN_PASSWORD=admin123
```

Run backend:

```bash
uvicorn app.main:app --reload --port 8080
```

Backend API: `http://localhost:8080`

## Frontend Setup (React + Vite)

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

## Main API Endpoints

- `POST /auth/register`
- `POST /auth/login`
- `POST /vpn` (user only)
- `GET /vpn` (user only)
- `GET /admin/users` (admin only)
- `GET /admin/requests` (admin only)
- `PATCH /admin/requests/{email}?request_id=<id>` (admin only)


