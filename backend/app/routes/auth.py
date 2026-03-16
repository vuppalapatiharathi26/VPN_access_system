from fastapi import APIRouter, HTTPException
from datetime import datetime
from ..models.user import UserRegister, UserLogin
from ..database import get_db
from ..utils.auth import hash_password, verify_password, create_token

router = APIRouter(prefix="/auth", tags=["Auth"])

@router.post("/register")
async def register(user: UserRegister):
    db = await get_db()
    
    # Normalize the email to lowercase
    normalized_email = user.email.lower()
    
    # Check using the normalized email
    if await db.users.find_one({"email": normalized_email}):
        raise HTTPException(status_code=400, detail="Email exists")
    
    await db.users.insert_one({
        "email": normalized_email, # Store it lowercase
        "full_name": user.full_name,
        "password": hash_password(user.password),
        "role": "user",
        "created_at": datetime.utcnow()
    })
    return {"message": "Registered successfully"}

@router.post("/login")
async def login(creds: UserLogin):
    db = await get_db()
    
    # Normalize the input
    normalized_email = creds.email.lower()
    
    # Search using the normalized email
    user = await db.users.find_one({"email": normalized_email})
    
    
    if not user or not verify_password(creds.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["email"], user["role"])
    return {
        "access_token": token,
        "token_type": "bearer",
        "role": user["role"],
        "email": user["email"],
        "full_name": user["full_name"]
    }
