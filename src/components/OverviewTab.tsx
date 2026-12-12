import React from 'react';
import {
  AlertTriangle,
  Compass,
  Droplets,
  Eye,
  Gauge,
  Star,
  Sun,
  Sunrise,
  Sunset,
  Wind,
} from 'lucide-react';
import { FEATURED_METRO_IDS, INDIA_LOCATIONS, IndiaLocation } from '../data/indiaLocations';
import { CitySnapshot, CityWeatherDetail } from '../services/weatherApi';
import {
  decodeWmoCode,
  deriveLiveAdvisories,
  formatCompassDirection,
  formatIstDayLabel,
  formatIstTime,
  formatRelativeTime,
} from '../utils/weatherHelpers';
import { HourlyChart } from './HourlyChart';
import { WeatherGlyph } from './WeatherGlyph';

interface OverviewTabProps {
  detail: CityWeatherDetail | null;
  loading: boolean;
  error: string | null;
  snapshots: Record<string, CitySnapshot>;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onSelectLocation: (loc: IndiaLocation) => void;
  onRetry: () => void;
  onOpenAqiTab: () => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  detail,
  loading,
  error,
  snapshots,
  favorites,
  onToggleFavorite,
  onSelectLocation,
  onRetry,
  onOpenAqiTab,
}) => {
  if (loading && !detail) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-64 rounded-3xl bg-slate-200 dark:bg-slate-800/80" />
        <div className="h-48 rounded-2xl bg-slate-200 dark:bg-slate-800/80" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800/80" />
          <div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800/80" />
        </div>
      </div>
    );
  }

  if (error && !detail) {
    return (
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center">
        <p className="text-base font-medium text-slate-900 dark:text-slate-100">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 px-5 py-2.5 min-h-[44px] rounded-xl bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-sm font-medium"
        >
          Retry Forecast
        </button>
      </div>
    );
  }

  if (!detail) return null;

  const { location, current, airQuality, hourly, daily, fetchedAt } = detail;
  const codeInfo = decodeWmoCode(current.weatherCode);
  const isFav = favorites.includes(location.id);
  const todayDaily = daily[0];
  const advisories = deriveLiveAdvisories({
    tempC: current.temperature,
    feelsLikeC: current.feelsLike,
    windGustsKmh: current.windGusts,
    precipitationMm: current.precipitation,
    weatherCode: current.weatherCode,
    uvIndex: current.uvIndex,
    indianAqi: airQuality.indianAqi.aqi,
  });

  const weekMin = Math.min(...daily.map((d) => d.tempMin));
  const weekMax = Math.max(...daily.map((d) => d.tempMax));
  const weekSpan = Math.max(1, weekMax - weekMin);

  const heroGradient = current.isDay
    ? codeInfo.category === 'rain' || codeInfo.category === 'storm'
      ? 'from-slate-800 via-slate-900 to-sky-950 text-white'
      : 'from-sky-700 via-blue-800 to-slate-900 text-white'
    : 'from-slate-900 via-indigo-950 to-slate-950 text-white';

  const metros = FEATURED_METRO_IDS.map((id) => INDIA_LOCATIONS.find((l) => l.id === id)).filter(
    (l): l is IndiaLocation => Boolean(l)
  );

  return (
    <div className="space-y-6">
      {/* Hero Current Conditions Card */}
      <section className={`rounded-3xl bg-gradient-to-br ${heroGradient} p-6 sm:p-8 shadow-sm`}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs sm:text-sm text-sky-100/85 truncate">
              {location.state} · {location.lat.toFixed(2)}°N, {location.lon.toFixed(2)}°E · Updated {formatRelativeTime(fetchedAt)}
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold font-display tracking-tight mt-1 text-balance">
              {location.name}
            </h1>
          </div>

          <button
            type="button"
            onClick={() => onToggleFavorite(location.id)}
            aria-label={isFav ? `Remove ${location.name} from pinned cities` : `Pin ${location.name}`}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 transition-colors shrink-0"
          >
            <Star className={`w-5 h-5 ${isFav ? 'fill-amber-400 text-amber-400' : 'text-white/85'}`} />
          </button>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="flex items-center gap-5">
            <WeatherGlyph
              category={codeInfo.category}
              isDay={current.isDay}
              className="w-16 h-16 sm:w-20 sm:h-20 shrink-0"
            />
            <div>
              <div className="text-5xl sm:text-6xl font-bold font-display tabular-nums leading-none">
                {Math.round(current.temperature)}°C
              </div>
              <div className="text-base sm:text-lg font-medium text-sky-50 mt-2">
                {codeInfo.label}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-sky-100/90 font-mono tabular-nums">
            <span>Feels {Math.round(current.feelsLike)}°C</span>
            {todayDaily && (
              <span>
                H {Math.round(todayDaily.tempMax)}° / L {Math.round(todayDaily.tempMin)}°
              </span>
            )}
            <span>RH {current.humidity}%</span>
            <span>Wind {Math.round(current.windSpeed)} km/h</span>
          </div>
        </div>
      </section>

      {/* Live Weather Advisories (Only when real thresholds are met) */}
      {advisories.length > 0 && (
        <section className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 p-4 sm:p-5">
          <div className="space-y-3">
            {advisories.map((adv) => (
              <div key={adv.id} className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {adv.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-0.5">
                    {adv.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 24-Hour Outlook */}
      <HourlyChart hourly={hourly} />

      {/* 7-Day Forecast + Atmospheric Telemetry Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 7-Day Daily Forecast */}
        <section className="lg:col-span-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6">
          <div className="flex items-baseline justify-between mb-3">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              7-Day Forecast
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Daily min & max
            </span>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {daily.map((day, idx) => {
              const info = decodeWmoCode(day.weatherCode);
              const leftPct = ((day.tempMin - weekMin) / weekSpan) * 100;
              const widthPct = Math.max(8, ((day.tempMax - day.tempMin) / weekSpan) * 100);

              return (
                <div
                  key={day.date}
                  className="py-3 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="w-28 sm:w-32 font-medium text-slate-900 dark:text-slate-100 truncate">
                    {formatIstDayLabel(day.date, idx)}
                  </div>

                  <div className="flex items-center gap-2 w-20 shrink-0">
                    <WeatherGlyph category={info.category} className="w-6 h-6 shrink-0" />
                    <span className="text-xs text-sky-600 dark:text-sky-400 font-mono tabular-nums">
                      {day.precipitationProbMax > 15 ? `${day.precipitationProbMax}%` : ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 flex-1 max-w-[190px]">
                    <span className="w-8 text-right text-slate-500 dark:text-slate-400 font-mono tabular-nums text-xs">
                      {Math.round(day.tempMin)}°
                    </span>
                    <div className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                      <div
                        className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-500 to-amber-500"
                        style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                      />
                    </div>
                    <span className="w-8 text-slate-900 dark:text-slate-100 font-semibold font-mono tabular-nums text-xs">
                      {Math.round(day.tempMax)}°
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Atmospheric & Air Quality Telemetry */}
        <section className="lg:col-span-6 space-y-4">
          {/* Indian AQI Summary Card */}
          <button
            type="button"
            onClick={onOpenAqiTab}
            className="w-full text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
          >
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  CPCB Indian Air Quality Index
                </div>
                <div className="flex items-baseline gap-2.5 mt-1">
                  <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {airQuality.indianAqi.aqi}
                  </span>
                  <span className={`text-sm font-semibold ${airQuality.indianAqi.colorClass}`}>
                    {airQuality.indianAqi.category}
                  </span>
                </div>
              </div>
              <span className="text-xs font-medium text-sky-600 dark:text-sky-400">
                Full AQI Breakdown
              </span>
            </div>

            <div className="mt-3 h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${Math.min(100, Math.max(4, (airQuality.indianAqi.aqi / 400) * 100))}%`,
                  backgroundColor: airQuality.indianAqi.barColor,
                }}
              />
            </div>
            <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400">
              {airQuality.indianAqi.guidance}
            </p>
          </button>

          {/* 6 Telemetry Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Wind className="w-3.5 h-3.5" />
                <span>Wind & Gusts</span>
              </div>
              <div className="mt-2 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {Math.round(current.windSpeed)} km/h
              </div>
              <div className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 font-mono">
                <Compass className="w-3 h-3" />
                <span>
                  {formatCompassDirection(current.windDirection)} · Gust {Math.round(current.windGusts)}
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Droplets className="w-3.5 h-3.5" />
                <span>Humidity</span>
              </div>
              <div className="mt-2 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {current.humidity}%
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                Dew point {Math.round(current.dewPoint)}°C
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Gauge className="w-3.5 h-3.5" />
                <span>Pressure</span>
              </div>
              <div className="mt-2 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {Math.round(current.pressure)} hPa
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Surface level
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Sun className="w-3.5 h-3.5" />
                <span>UV Index</span>
              </div>
              <div className="mt-2 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {current.uvIndex.toFixed(1)}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {current.uvIndex >= 8 ? 'Very High' : current.uvIndex >= 6 ? 'High' : current.uvIndex >= 3 ? 'Moderate' : 'Low'}
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Eye className="w-3.5 h-3.5" />
                <span>Visibility</span>
              </div>
              <div className="mt-2 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {current.visibilityKm.toFixed(1)} km
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Cloud cover {current.cloudCover}%
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Sunrise className="w-3.5 h-3.5" />
                <span>Sun Cycle</span>
              </div>
              <div className="mt-2 text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {formatIstTime(todayDaily?.sunrise)} IST
              </div>
              <div className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                <Sunset className="w-3 h-3" />
                <span>{formatIstTime(todayDaily?.sunset)} IST</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Major Indian Metros Quick-Switch */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6">
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Major Indian Metros
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Live snapshot across India
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {metros.map((metro) => {
            const snap = snapshots[metro.id];
            const info = snap ? decodeWmoCode(snap.weatherCode) : null;
            const active = metro.id === location.id;
            return (
              <button
                key={metro.id}
                type="button"
                onClick={() => onSelectLocation(metro)}
                className={`text-left rounded-xl p-3.5 border transition-colors min-h-[44px] ${
                  active
                    ? 'bg-sky-50 dark:bg-sky-950/40 border-sky-400 dark:border-sky-600'
                    : 'bg-slate-50/70 dark:bg-slate-950/40 border-slate-200/70 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {metro.name}
                  </span>
                  {info && snap && (
                    <WeatherGlyph category={info.category} isDay={snap.isDay} className="w-6 h-6 shrink-0" />
                  )}
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {snap ? `${Math.round(snap.temperature)}°` : '--'}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {info ? info.shortLabel : 'Loading'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
