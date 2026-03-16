from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from .database import connect_db, close_db, get_db
from .routes import auth, vpn_requests, admin
from .config import settings
from .utils.auth import hash_password
from datetime import datetime

@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    await create_admin()
    yield
    await close_db()

app = FastAPI(title="VPN Access System", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(vpn_requests.router)
app.include_router(admin.router)

async def create_admin():
    db = await get_db()
    if not await db.users.find_one({"email": settings.admin_email}):
        await db.users.insert_one({
            "email": settings.admin_email,
            "full_name": "Admin",
            "password": hash_password(settings.admin_password),
            "role": "admin",
            "created_at": datetime.utcnow()
        })
        print(f"✅ Admin created: {settings.admin_email} / {settings.admin_password}")

@app.get("/")
def root():
    return {"message": "VPN System API"}