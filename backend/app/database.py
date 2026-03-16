from motor.motor_asyncio import AsyncIOMotorClient
from .config import settings

class Database:
    client = None

db = Database()

async def connect_db():
    db.client = AsyncIOMotorClient(settings.mongodb_url)
    print("✅ Connected to MongoDB")

async def close_db():
    if db.client:
        db.client.close()

async def get_db():
    return db.client[settings.database_name]