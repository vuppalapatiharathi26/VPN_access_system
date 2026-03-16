from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime
from bson import ObjectId
from ..models.vpn_request import VPNCreate
from ..database import get_db
from ..utils.dependencies import get_current_user

router = APIRouter(prefix="/vpn", tags=["VPN"])

@router.post("")
async def create_request(data: VPNCreate, user: dict = Depends(get_current_user)):
    # Prevent admin from creating requests
    if user["role"] == "admin":
        raise HTTPException(status_code=403, detail="Admin cannot create VPN requests")
    
    db = await get_db()
    
    request = {
        "email": user["email"],
        "reason": data.reason,
        "user_notes": data.user_notes,
        "status": "pending",
        "created_at": datetime.utcnow(),
        "updated_at": None,
        "admin_comment": None,
        "reviewed_by": None
    }
    
    result = await db.requests.insert_one(request)
    return {"message": "Request created", "id": str(result.inserted_id)}

@router.get("")
async def get_my_requests(user: dict = Depends(get_current_user)):
    # Prevent admin from accessing this endpoint
    if user["role"] == "admin":
        raise HTTPException(status_code=403, detail="Admin should use /admin/requests endpoint")
    
    db = await get_db()
    requests = await db.requests.find({"email": user["email"]}).sort("created_at", -1).to_list(100)
    
    for req in requests:
        req["id"] = str(req.pop("_id"))
    
    return requests