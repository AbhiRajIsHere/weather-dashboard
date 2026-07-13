import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { CurrentWeather, DailyForecast, GeoResult } from './models';

/**
 * Talks to the free Open-Meteo API (no API key required).
 * Geocoding: city name -> coordinates.
 * Forecast: coordinates -> current weather + 7-day forecast.
 */
@Injectable({ providedIn: 'root' })
export class WeatherService {
  private http = inject(HttpClient);

  private readonly geoUrl = 'https://geocoding-api.open-meteo.com/v1/search';
  private readonly forecastUrl = 'https://api.open-meteo.com/v1/forecast';

  geocode(city: string): Observable<GeoResult | null> {
    const url = `${this.geoUrl}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    return this.http.get<{ results?: GeoResult[] }>(url).pipe(
      map((res) => res.results?.[0] ?? null)
    );
  }

  current(lat: number, lon: number): Observable<CurrentWeather> {
    const url =
      `${this.forecastUrl}?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;
    return this.http.get<any>(url).pipe(
      map((res) => ({
        temperature: Math.round(res.current.temperature_2m),
        humidity: res.current.relative_humidity_2m,
        weatherCode: res.current.weather_code,
        windSpeed: Math.round(res.current.wind_speed_10m),
      }))
    );
  }

  forecast(lat: number, lon: number): Observable<DailyForecast[]> {
    const url =
      `${this.forecastUrl}?latitude=${lat}&longitude=${lon}` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`;
    return this.http.get<any>(url).pipe(
      map((res) =>
        res.daily.time.map((date: string, i: number) => ({
          date,
          code: res.daily.weather_code[i],
          max: Math.round(res.daily.temperature_2m_max[i]),
          min: Math.round(res.daily.temperature_2m_min[i]),
        }))
      )
    );
  }
}

/** Maps WMO weather codes to a readable label + emoji icon. */
export function describeWeather(code: number): { label: string; icon: string } {
  const map: Record<number, { label: string; icon: string }> = {
    0: { label: 'Clear sky', icon: '☀️' },
    1: { label: 'Mainly clear', icon: '🌤️' },
    2: { label: 'Partly cloudy', icon: '⛅' },
    3: { label: 'Overcast', icon: '☁️' },
    45: { label: 'Fog', icon: '🌫️' },
    48: { label: 'Rime fog', icon: '🌫️' },
    51: { label: 'Light drizzle', icon: '🌦️' },
    53: { label: 'Drizzle', icon: '🌦️' },
    55: { label: 'Dense drizzle', icon: '🌧️' },
    61: { label: 'Light rain', icon: '🌦️' },
    63: { label: 'Rain', icon: '🌧️' },
    65: { label: 'Heavy rain', icon: '🌧️' },
    71: { label: 'Light snow', icon: '🌨️' },
    73: { label: 'Snow', icon: '❄️' },
    75: { label: 'Heavy snow', icon: '❄️' },
    80: { label: 'Rain showers', icon: '🌦️' },
    81: { label: 'Rain showers', icon: '🌧️' },
    82: { label: 'Violent showers', icon: '⛈️' },
    95: { label: 'Thunderstorm', icon: '⛈️' },
    96: { label: 'Thunderstorm + hail', icon: '⛈️' },
    99: { label: 'Thunderstorm + hail', icon: '⛈️' },
  };
  return map[code] ?? { label: 'Unknown', icon: '🌡️' };
}
