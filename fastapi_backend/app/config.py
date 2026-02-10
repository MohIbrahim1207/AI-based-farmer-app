from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    secret_key: str = "dev_secret_change_me"
    access_token_expire_minutes: int = 60
    database_url: str = "sqlite:///./farmer.db"
    openweather_api_key: str = ""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")


settings = Settings()
