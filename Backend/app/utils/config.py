from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    integrity_key: str = "default_integrity_key"
    vault_key: str = "default_vault_encryption_key"
    database_url: str = "sqlite:///./data/bioshield.db"
    
    feature_dim: int = 256
    template_dim: int = 256
    
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra='ignore')

settings = Settings()
