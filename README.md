# 🌦️ Weather Dashboard

A responsive weather app built with **Angular 19** (standalone components + signals). Search any city and see the current conditions plus a 7-day forecast — powered by the free [Open-Meteo API](https://open-meteo.com/) (no API key required).

---

## ✨ Features

- 🔍 **City search** with live geocoding
- 🌡️ **Current weather** — temperature, humidity, wind, conditions
- 📅 **7-day forecast** with high/low temperatures
- 🎨 **Weather icons** mapped from WMO weather codes
- ⚡ **Signals-based state** — modern, zoneless-ready reactivity
- 📱 **Fully responsive** glassmorphism UI

---

## 🛠️ Tech Stack

- **Angular 19** — standalone components, signals, new control flow (`@if` / `@for`)
- **TypeScript** · **RxJS** · **HttpClient**
- **Open-Meteo API** — geocoding + forecast (free, keyless)

---

## 🚀 Getting Started

```bash
npm install
ng serve
```
Open `http://localhost:4200`.

To build for production:
```bash
ng build
```

---

## 🧭 How it works

1. `WeatherService.geocode()` turns a city name into latitude/longitude.
2. `WeatherService.current()` and `.forecast()` fetch conditions from Open-Meteo.
3. WMO weather codes are mapped to labels + emoji via `describeWeather()`.
4. The component holds all state in **signals** (`current`, `daily`, `loading`, `error`).

---

## 📄 License

MIT © Abhishek Raj
