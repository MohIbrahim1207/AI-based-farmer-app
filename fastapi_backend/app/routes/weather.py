import logging
from fastapi import APIRouter, HTTPException, Query
import httpx

from ..config import settings

logger = logging.getLogger(__name__)

router = APIRouter(tags=["weather"])

# Regional/State name mapping to representative major cities
STATE_CITY_MAPPING = {
    "punjab": "Chandigarh",
    "haryana": "Chandigarh",
    "rajasthan": "Jaipur",
    "maharashtra": "Mumbai",
    "karnataka": "Bengaluru",
    "tamil nadu": "Chennai",
    "up": "Lucknow",
    "uttar pradesh": "Lucknow",
    "mp": "Bhopal",
    "madhya pradesh": "Bhopal",
    "bihar": "Patna",
    "west bengal": "Kolkata",
    "gujarat": "Ahmedabad",
    "kerala": "Thiruvananthapuram",
}


@router.get("/weather")
async def get_weather(city: str = Query("Delhi")):
    city_query = city.strip()
    if not city_query:
        raise HTTPException(status_code=400, detail="City query parameter 'city' cannot be empty.")

    api_key = settings.openweather_api_key.strip()
    if not api_key:
        logger.error("OpenWeather API key is missing in settings.")
        raise HTTPException(
            status_code=401,
            detail="OpenWeather API key is missing or not configured. Please set OPENWEATHER_API_KEY in backend .env file.",
        )

    # Map state names to representative cities if applicable (e.g. Punjab -> Chandigarh)
    target_city = STATE_CITY_MAPPING.get(city_query.lower(), city_query)

    url = "https://api.openweathermap.org/data/2.5/weather"
    params = {
        "q": target_city,
        "appid": api_key,
        "units": "metric",
    }

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(url, params=params)
    except httpx.TimeoutException:
        logger.error(f"Timeout while requesting OpenWeather API for '{target_city}'")
        raise HTTPException(
            status_code=504,
            detail="OpenWeather API request timed out. Please try again.",
        )
    except httpx.RequestError as exc:
        logger.error(f"Network error connecting to OpenWeather API for '{target_city}': {exc}")
        raise HTTPException(
            status_code=502,
            detail="Unable to reach OpenWeather API service. Please check backend network connection.",
        )

    if response.status_code == 200:
        data = response.json()
        
        rain_info = data.get("rain") or {}
        rain_mm = rain_info.get("1h") if "1h" in rain_info else rain_info.get("3h")
        
        weather_list = data.get("weather") or [{}]
        primary_weather = weather_list[0] if weather_list else {}

        display_name = data.get("name", city_query.capitalize())
        if city_query.lower() in STATE_CITY_MAPPING and display_name.lower() != city_query.lower():
            display_name = f"{city_query.capitalize()} ({display_name})"

        return {
            "city": display_name,
            "country": data.get("sys", {}).get("country"),
            "temperature_c": data.get("main", {}).get("temp"),
            "feels_like_c": data.get("main", {}).get("feels_like"),
            "temp_min_c": data.get("main", {}).get("temp_min"),
            "temp_max_c": data.get("main", {}).get("temp_max"),
            "pressure": data.get("main", {}).get("pressure"),
            "humidity": data.get("main", {}).get("humidity"),
            "wind_speed": data.get("wind", {}).get("speed"),
            "wind_deg": data.get("wind", {}).get("deg"),
            "clouds": data.get("clouds", {}).get("all"),
            "rain_mm": rain_mm,
            "description": primary_weather.get("description", "N/A"),
            "condition": primary_weather.get("main", "N/A"),
            "icon": primary_weather.get("icon"),
            "sunrise": data.get("sys", {}).get("sunrise"),
            "sunset": data.get("sys", {}).get("sunset"),
        }
    elif response.status_code == 401:
        logger.error("OpenWeather API key rejected (401 Unauthorized).")
        raise HTTPException(
            status_code=401,
            detail="Invalid OpenWeather API key. Please verify OPENWEATHER_API_KEY in backend .env file.",
        )
    elif response.status_code == 404:
        logger.warning(f"City '{target_city}' not found in OpenWeather API (404).")
        raise HTTPException(
            status_code=404,
            detail=f"City '{city_query}' not found by OpenWeather. Please provide a valid city name (e.g., Delhi, Chennai, Mumbai, Chandigarh, Amritsar).",
        )
    elif response.status_code == 429:
        logger.error("OpenWeather API rate limit exceeded (429).")
        raise HTTPException(
            status_code=429,
            detail="OpenWeather API rate limit exceeded. Please try again later.",
        )
    elif response.status_code >= 500:
        logger.error(f"OpenWeather API server error ({response.status_code}): {response.text}")
        raise HTTPException(
            status_code=502,
            detail="OpenWeather service is currently experiencing upstream errors. Please try again later.",
        )
    else:
        logger.error(f"OpenWeather API unexpected response ({response.status_code}): {response.text}")
        raise HTTPException(
            status_code=response.status_code,
            detail=f"OpenWeather API returned status code {response.status_code}.",
        )


