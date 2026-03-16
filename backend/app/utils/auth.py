from datetime import datetime, timedelta
from jose import jwt
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError #argon is one of the strong hashing and it help to revent the issue same passwords.
from ..config import settings 

ph = PasswordHasher() # take normal password and turn it into complex password hashes.

def hash_password(password: str) -> str:
    return ph.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    try:
        ph.verify(hashed, plain)
        return True
    except VerifyMismatchError:
        return False

def create_token(email: str, role: str) -> str:
    expire = datetime.utcnow() + timedelta(hours=24)
    data = {"sub": email, "role": role, "exp": expire}
    return jwt.encode(data, settings.secret_key, algorithm="HS256")

def decode_token(token: str):
    try:
        return jwt.decode(token, settings.secret_key, algorithms=["HS256"])
    except:
        return None