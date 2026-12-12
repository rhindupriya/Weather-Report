# Mausam — All-India Real-Time Weather & Air Quality App

**Mausam** is a mobile-first Progressive Web App (PWA) built with React, TypeScript, Vite, and Tailwind CSS that delivers real-time weather conditions, multi-day forecasts, and Indian National Air Quality Index (NAQI) telemetry across all 28 Indian states and 8 union territories.

Designed for Android home-screen installation and responsive desktop use, Mausam streams live meteorological observations without requiring third-party API keys and caches recent forecasts for offline viewing.

---

## Key Features

- **All-India Live Coverage**: Preconfigured stations covering state capitals, union territories, and major metros across North, South, East, West, Central, Northeast India, and the Islands, plus live geocoding search for any Indian city, town, or district.
- **Interactive All-India Weather Map**: Coordinate-projected SVG map of India with switchable live layers (`Temp (°C)`, `Rain / RH`, `Wind (km/h)`, and `Indian AQI`), regional filters, and live All-India extremes (warmest, coolest, windiest, and highest AQI stations).
- **24-Hour & 7-Day Forecasts**: Smooth SVG 24-hour temperature outlook with precipitation probability in IST (`UTC+05:30`), 7-day thermal range bars, sunrise/sunset times, UV index, visibility, dew point, pressure, and wind gusts.
- **CPCB Indian National Air Quality Index (NAQI)**: Computes official CPCB sub-indices and categories (`Good`, `Satisfactory`, `Moderate`, `Poor`, `Very Poor`, `Severe`) from live `PM2.5`, `PM10`, `NO₂`, `O₃`, `SO₂`, and `CO` readings, alongside an All-India AQI ranking monitor.
- **Live Weather Advisories**: Derives real-time heatwave, cold wave, thunderstorm, heavy rainfall, high wind gust, UV, and poor air quality alerts from live meteorological thresholds.
- **GPS Location & Pinned Cities**: One-tap browser geolocation detection (`My Location`), pinned favorite cities, and light/dark theme persistence stored in `localStorage`.
- **Installable Android & iOS PWA**: Configured with `vite-plugin-pwa`, Workbox offline caching, standalone manifest, maskable icons, and an in-app install prompt.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React icons
- **PWA & Offline**: `vite-plugin-pwa`, Workbox runtime caching (`NetworkFirst` for weather APIs, `CacheFirst` for fonts)
- **Live Data APIs**:
  - [Open-Meteo Weather Forecast API](https://open-meteo.com/) (current conditions, 24h hourly, 7-day daily)
  - [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api) (particulate and gas concentrations)
  - [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) (filtered to `countryCode=IN`)

---

## Project Structure

```text
├── index.html                  # HTML entry point, meta tags, Google Fonts, iOS/Android PWA links
├── metadata.json               # App metadata and geolocation capability declaration
├── vite.config.ts              # Vite + Tailwind + VitePWA manifest and Workbox config
├── public/
│   ├── icon.svg                # Vector app icon
│   ├── apple-touch-icon.png    # 180x180 iOS home-screen icon
│   ├── pwa-192x192.png         # 192x192 Android app icon
│   ├── pwa-512x512.png         # 512x512 Android splash/launcher icon
│   └── pwa-maskable-512x512.png# 512x512 maskable icon with safe-zone padding
└── src/
    ├── App.tsx                 # Main application shell, navigation, geolocation, theme, state
    ├── index.css               # Tailwind CSS v4 setup and typography variables
    ├── main.tsx                # React root mount
    ├── data/
    │   └── indiaLocations.ts   # All-India states, UTs, regions, and metro coordinates
    ├── services/
    │   └── weatherApi.ts       # Open-Meteo batch snapshots, city detail, geocoding, local cache
    ├── utils/
    │   └── weatherHelpers.ts   # WMO code decoder, CPCB NAQI calculator, advisories, IST formatting
    ├── hooks/
    │   ├── usePWAInstall.ts    # Android Chrome beforeinstallprompt & iOS install detection
    │   └── useOnlineStatus.ts  # Browser connectivity listener
    └── components/
        ├── OverviewTab.tsx     # Hero current weather, advisories, 7-day forecast, telemetry
        ├── HourlyChart.tsx     # 24-hour SVG temperature curve and hourly cards
        ├── IndiaWeatherMap.tsx # Interactive India map with live layers and station extremes
        ├── CitiesDirectoryTab.tsx # All-India city search, region filters, and pinned cities
        ├── AirQualityTab.tsx   # Detailed CPCB NAQI breakdown and All-India AQI leaderboard
        ├── WeatherGlyph.tsx    # Custom SVG meteorological weather icons
        ├── PWAInstallButton.tsx# In-app Android/iOS install trigger and guide modal
        └── OfflineIndicator.tsx# Offline mode status banner
```

---

## Getting Started

### Prerequisites

- Node.js 18+ (or Bun)

### Installation & Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server (runs on port `3000`):
   ```bash
   npm run dev
   ```

3. Type-check and build for production:
   ```bash
   npm run lint
   npm run build
   ```

4. Preview the production build locally:
   ```bash
   npm run preview
   ```

---

## Installing on Android (PWA)

1. Open the hosted app URL in **Google Chrome** on your Android device.
2. Tap **Install App** in the app bar (or open Chrome's **⋮** menu and select **Install app** / **Add to Home screen**).
3. Launch **Mausam** from your Android home screen or app drawer in standalone full-screen mode.
