from fastapi import APIRouter, HTTPException, Query
import httpx

from ..config import settings

router = APIRouter(tags=["weather"])


@router.get("/weather")
async def get_weather(city: str = Query("Delhi")):
    if not settings.openweather_api_key:
        return {
            "city": city,
            "temperature_c": None,
            "description": "OPENWEATHER_API_KEY not set",
        }

    url = "https://api.openweathermap.org/data/2.5/weather"
    params = {
        "q": city,
        "appid": settings.openweather_api_key,
        "units": "metric",
    }

    async with httpx.AsyncClient(timeout=10) as client:
        response = await client.get(url, params=params)

    if response.status_code != 200:
        raise HTTPException(status_code=400, detail="Unable to fetch weather")

    data = response.json()
    return {
        "city": data.get("name", city),
        "temperature_c": data.get("main", {}).get("temp"),
        "description": (data.get("weather") or [{}])[0].get("description", "N/A"),
        "humidity": data.get("main", {}).get("humidity"),
        "wind_speed": data.get("wind", {}).get("speed"),
        "feels_like_c": data.get("main", {}).get("feels_like"),
    }
