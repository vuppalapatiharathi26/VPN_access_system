from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    mongodb_url: str = "mongodb://localhost:27017"
    database_name: str = "vpn_system"
    secret_key: str = "secret-key-change-in-production-12345"
    admin_email: str = "admin@company.com"
    admin_password: str = "admin123"
    
    class Config:
        env_file = ".env"

settings = Settings()