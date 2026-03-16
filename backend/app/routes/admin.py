from fastapi import APIRouter, Depends, HTTPException
from datetime import datetime
from bson import ObjectId # objectid is used for MongoDB format for id check.
from ..models.vpn_request import VPNUpdate
from ..database import get_db # to get the database from MongoDB
from ..utils.dependencies import admin_only #only admin accessed

router = APIRouter(prefix="/admin", tags=["Admin"])

@router.get("/users")
async def get_users(admin: dict = Depends(admin_only)):
    db = await get_db()
    users = await db.users.find({"role": "user"}).sort("created_at", -1).to_list(100) # fetch the first 100 users.
    
    for user in users:   # used to prevent data from leaking
        user.pop("_id", None)
        user.pop("password", None)
    
    return users

@router.get("/requests")
async def get_all_requests(admin: dict = Depends(admin_only)):
    db = await get_db()
    requests = await db.requests.find().sort("created_at", -1).to_list(100) # grab the first 100 requests.
    
    for req in requests:
        req["id"] = str(req.pop("_id")) # based on the id it reflects the requests.
    
    return requests

@router.patch("/requests/{email}")
async def update_request(
    email: str, 
    request_id: str, 
    update: VPNUpdate, 
    admin: dict = Depends(admin_only)
):
    db = await get_db()
    
    # Validate status of the requests 
    if update.status not in ['approved', 'rejected']:
        raise HTTPException(status_code=400, detail="Status must be 'approved' or 'rejected'")
    
    # Validate ObjectId
    try:
        obj_id = ObjectId(request_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid request ID")
    
    # Check if request exists and is pending
    existing_request = await db.requests.find_one({"_id": obj_id, "email": email})
    if not existing_request:
        raise HTTPException(status_code=404, detail="Request not found")
    
    if existing_request["status"] != "pending":
        raise HTTPException(status_code=400, detail="Only pending requests can be updated")
    
    # Update request
    result = await db.requests.update_one(
        {"_id": obj_id, "email": email},
        {"$set": { # set is used by mongodb to update certain fields 
            "status": update.status,
            "admin_comment": update.admin_comment,
            "updated_at": datetime.utcnow(),
            "reviewed_by": admin["email"]
        }}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Request not found")
    
    return {
        "message": f"Request {update.status} successfully",
        "request_id": request_id
    }