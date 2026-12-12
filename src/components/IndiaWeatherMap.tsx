import React, { useMemo, useState } from 'react';
import { ArrowRight, Droplets, Flame, Snowflake, Wind } from 'lucide-react';
import { INDIA_LOCATIONS, INDIA_REGIONS, IndiaLocation, IndiaRegion } from '../data/indiaLocations';
import { CitySnapshot } from '../services/weatherApi';
import { decodeWmoCode } from '../utils/weatherHelpers';
import { WeatherGlyph } from './WeatherGlyph';

type MapLayer = 'temp' | 'rain' | 'wind' | 'aqi';

interface IndiaWeatherMapProps {
  snapshots: Record<string, CitySnapshot>;
  selectedLocation: IndiaLocation;
  onSelectLocation: (loc: IndiaLocation) => void;
  onOpenFullForecast: (loc: IndiaLocation) => void;
}

const INDIA_MAINLAND_COORDS: [number, number][] = [
  [35.5, 74.5], [36.8, 75.5], [35.9, 77.6], [34.6, 79.2], [33.2, 79.4],
  [32.1, 78.7], [31.2, 79.0], [30.2, 80.3], [29.5, 80.2], [28.8, 80.1],
  [28.0, 81.2], [27.5, 83.2], [26.9, 85.2], [26.5, 87.9], [27.1, 88.1],
  [28.0, 88.6], [27.2, 88.9], [26.9, 89.8], [26.9, 91.8], [27.8, 92.2],
  [29.1, 95.3], [28.3, 97.3], [27.3, 97.0], [26.5, 95.4], [25.3, 94.9],
  [24.0, 94.3], [23.4, 93.3], [22.1, 92.9], [23.2, 92.3], [24.3, 92.2],
  [23.8, 91.2], [24.9, 92.3], [25.2, 89.9], [26.2, 89.7], [26.4, 88.3],
  [25.3, 88.7], [24.2, 88.6], [23.1, 88.9], [21.6, 88.9], [21.6, 87.6],
  [20.6, 86.9], [19.8, 85.9], [18.8, 84.5], [17.7, 83.3], [16.6, 82.3],
  [15.8, 80.9], [14.5, 80.2], [13.1, 80.3], [11.9, 79.8], [10.3, 79.9],
  [9.3, 79.3], [8.1, 77.5], [8.5, 76.9], [9.9, 76.2], [11.3, 75.7],
  [12.9, 74.8], [14.8, 74.1], [15.5, 73.8], [17.0, 73.3], [19.1, 72.8],
  [20.4, 72.8], [21.6, 72.6], [21.0, 71.5], [20.7, 70.4], [22.2, 69.0],
  [22.9, 69.7], [23.8, 68.4], [24.4, 71.1], [25.8, 70.2], [26.9, 69.6],
  [27.9, 70.4], [29.1, 72.8], [30.2, 73.9], [31.6, 74.5], [32.6, 74.5],
  [33.8, 73.9], [34.6, 73.8],
];

const ANDAMAN_ISLANDS: [number, number][] = [
  [13.4, 92.9], [12.5, 92.8], [11.6, 92.7], [10.6, 92.5], [9.2, 92.8], [7.2, 93.8],
];

const LAKSHADWEEP_ISLANDS: [number, number][] = [
  [11.3, 72.8], [10.6, 72.6], [10.1, 72.3], [8.3, 73.0],
];

const LON_MIN = 67.5;
const LON_MAX = 98.2;
const LAT_MIN = 6.2;
const LAT_MAX = 37.6;
const SVG_W = 620;
const SVG_H = 680;
const PAD = 28;

function project(lat: number, lon: number): { x: number; y: number } {
  const x = PAD + ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * (SVG_W - PAD * 2);
  const y = PAD + ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * (SVG_H - PAD * 2);
  return { x, y };
}

function getMarkerColor(layer: MapLayer, snap?: CitySnapshot): string {
  if (!snap) return '#64748B';
  if (layer === 'temp') {
    const t = snap.temperature;
    if (t >= 38) return '#DC2626';
    if (t >= 30) return '#EA580C';
    if (t >= 22) return '#D97706';
    if (t >= 12) return '#0284C7';
    return '#2563EB';
  }
  if (layer === 'rain') {
    if (snap.precipitation >= 5) return '#1D4ED8';
    if (snap.precipitation > 0) return '#0284C7';
    if (snap.cloudCover >= 70) return '#475569';
    return '#0D9488';
  }
  if (layer === 'wind') {
    if (snap.windSpeed >= 30) return '#B91C1C';
    if (snap.windSpeed >= 18) return '#D97706';
    return '#0284C7';
  }
  return snap.indianAqi.barColor;
}

function getMarkerMetric(layer: MapLayer, snap?: CitySnapshot): string {
  if (!snap) return '--';
  if (layer === 'temp') return `${Math.round(snap.temperature)}°`;
  if (layer === 'rain') return snap.precipitation > 0 ? `${snap.precipitation.toFixed(1)}` : `${snap.humidity}%`;
  if (layer === 'wind') return `${Math.round(snap.windSpeed)}`;
  return `${snap.indianAqi.aqi}`;
}

export const IndiaWeatherMap: React.FC<IndiaWeatherMapProps> = ({
  snapshots,
  selectedLocation,
  onSelectLocation,
  onOpenFullForecast,
}) => {
  const [layer, setLayer] = useState<MapLayer>('temp');
  const [regionFilter, setRegionFilter] = useState<'All' | IndiaRegion>('All');

  const mainlandPath = useMemo(() => {
    return (
      INDIA_MAINLAND_COORDS.map(([lat, lon], idx) => {
        const { x, y } = project(lat, lon);
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      }).join(' ') + ' Z'
    );
  }, []);

  const visibleStations = useMemo(() => {
    return INDIA_LOCATIONS.filter((loc) =>
      regionFilter === 'All' ? true : loc.region === regionFilter
    );
  }, [regionFilter]);

  // Prioritize capitals and metros first on All-India view to prevent label crowding while keeping all selectable
  const mapStations = useMemo(() => {
    if (regionFilter !== 'All') return visibleStations;
    return INDIA_LOCATIONS.filter((l) => l.isCapital || l.isMetro || l.id === selectedLocation.id);
  }, [regionFilter, visibleStations, selectedLocation.id]);

  const extremes = useMemo(() => {
    const entries = INDIA_LOCATIONS.map((loc) => ({ loc, snap: snapshots[loc.id] })).filter(
      (x): x is { loc: IndiaLocation; snap: CitySnapshot } => Boolean(x.snap)
    );
    if (entries.length === 0) return null;

    const warmest = [...entries].sort((a, b) => b.snap.temperature - a.snap.temperature)[0];
    const coolest = [...entries].sort((a, b) => a.snap.temperature - b.snap.temperature)[0];
    const windiest = [...entries].sort((a, b) => b.snap.windSpeed - a.snap.windSpeed)[0];
    const highestAqi = [...entries].sort((a, b) => b.snap.indianAqi.aqi - a.snap.indianAqi.aqi)[0];

    return { warmest, coolest, windiest, highestAqi };
  }, [snapshots]);

  const activeSnap = snapshots[selectedLocation.id];
  const activeCode = activeSnap ? decodeWmoCode(activeSnap.weatherCode) : null;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              All-India Live Weather Map
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Tap any state capital or metro station to inspect real-time conditions
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start">
            {(
              [
                { id: 'temp', label: 'Temp (°C)' },
                { id: 'rain', label: 'Rain / RH' },
                { id: 'wind', label: 'Wind (km/h)' },
                { id: 'aqi', label: 'Indian AQI' },
              ] as { id: MapLayer; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLayer(item.id)}
                className={`px-3 py-1.5 min-h-[38px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  layer === item.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-3">
          {INDIA_REGIONS.map((reg) => (
            <button
              key={reg}
              type="button"
              onClick={() => setRegionFilter(reg)}
              className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                regionFilter === reg
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-sky-500 dark:text-slate-950 dark:border-sky-500'
                  : 'bg-transparent text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {reg === 'All' ? 'All India' : reg}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start mt-2">
          <div className="lg:col-span-7 relative rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 overflow-hidden p-2 sm:p-4">
            <svg
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="w-full h-auto max-h-[540px] select-none"
              role="img"
              aria-label="Interactive weather map of India"
            >
              {/* Subtle graticule lines */}
              {[10, 15, 20, 25, 30, 35].map((lat) => {
                const { y } = project(lat, LON_MIN);
                return (
                  <line
                    key={`lat-${lat}`}
                    x1={PAD}
                    y1={y}
                    x2={SVG_W - PAD}
                    y2={y}
                    className="stroke-slate-200/70 dark:stroke-slate-800/80"
                    strokeWidth="0.8"
                    strokeDasharray="3 4"
                  />
                );
              })}
              {[70, 75, 80, 85, 90, 95].map((lon) => {
                const { x } = project(LAT_MIN, lon);
                return (
                  <line
                    key={`lon-${lon}`}
                    x1={x}
                    y1={PAD}
                    x2={x}
                    y2={SVG_H - PAD}
                    className="stroke-slate-200/70 dark:stroke-slate-800/80"
                    strokeWidth="0.8"
                    strokeDasharray="3 4"
                  />
                );
              })}

              {/* Mainland India */}
              <path
                d={mainlandPath}
                className="fill-sky-50/90 dark:fill-slate-900 stroke-slate-300 dark:stroke-slate-700"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />

              {/* Island groups */}
              {ANDAMAN_ISLANDS.map(([lat, lon], idx) => {
                const { x, y } = project(lat, lon);
                return (
                  <circle
                    key={`andaman-${idx}`}
                    cx={x}
                    cy={y}
                    r={idx === 2 ? 4 : 2.5}
                    className="fill-sky-100 dark:fill-slate-800 stroke-slate-400 dark:stroke-slate-600"
                    strokeWidth="1"
                  />
                );
              })}
              {LAKSHADWEEP_ISLANDS.map(([lat, lon], idx) => {
                const { x, y } = project(lat, lon);
                return (
                  <circle
                    key={`laksha-${idx}`}
                    cx={x}
                    cy={y}
                    r={2.5}
                    className="fill-sky-100 dark:fill-slate-800 stroke-slate-400 dark:stroke-slate-600"
                    strokeWidth="1"
                  />
                );
              })}

              {/* Live Weather Station Markers */}
              {mapStations.map((loc) => {
                const { x, y } = project(loc.lat, loc.lon);
                const snap = snapshots[loc.id];
                const isSelected = loc.id === selectedLocation.id;
                const fill = getMarkerColor(layer, snap);
                const metricText = getMarkerMetric(layer, snap);

                return (
                  <g
                    key={loc.id}
                    transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}
                    onClick={() => onSelectLocation(loc)}
                    className="cursor-pointer group"
                    role="button"
                    tabIndex={0}
                    aria-label={`${loc.name}, ${loc.state}: ${metricText}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectLocation(loc);
                      }
                    }}
                  >
                    {isSelected && (
                      <circle
                        r="19"
                        fill="none"
                        stroke="#0284C7"
                        strokeWidth="2.2"
                        strokeOpacity="0.65"
                      />
                    )}
                    <rect
                      x="-17"
                      y="-11"
                      width="34"
                      height="22"
                      rx="6"
                      fill={fill}
                      stroke={isSelected ? '#FFFFFF' : 'rgba(255,255,255,0.75)'}
                      strokeWidth={isSelected ? '2' : '1'}
                    />
                    <text
                      x="0"
                      y="3.8"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="10.5"
                      fontWeight="600"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {metricText}
                    </text>
                    {(isSelected || loc.isMetro || regionFilter !== 'All') && (
                      <text
                        x="0"
                        y="22"
                        textAnchor="middle"
                        className="fill-slate-700 dark:fill-slate-300 text-[9.5px] font-medium pointer-events-none"
                        style={{ paintOrder: 'stroke', strokeWidth: '2.5px' }}
                      >
                        {loc.name.split(' ')[0]}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="lg:col-span-5 space-y-4">
            {/* Selected Station Summary */}
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-5">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {selectedLocation.state} · {selectedLocation.region} India
              </div>
              <div className="flex items-center justify-between gap-3 mt-1">
                <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {selectedLocation.name}
                </h3>
                {activeCode && activeSnap && (
                  <WeatherGlyph
                    category={activeCode.category}
                    isDay={activeSnap.isDay}
                    className="w-11 h-11 shrink-0"
                  />
                )}
              </div>

              {activeSnap ? (
                <>
                  <div className="mt-4 flex items-baseline gap-3">
                    <span className="text-4xl font-bold font-display text-slate-900 dark:text-slate-100 tabular-nums">
                      {Math.round(activeSnap.temperature)}°C
                    </span>
                    <span className="text-sm text-slate-600 dark:text-slate-300">
                      {activeCode?.label} · Feels like {Math.round(activeSnap.feelsLike)}°
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-800 text-sm">
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Humidity</div>
                      <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                        {activeSnap.humidity}%
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Wind</div>
                      <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                        {Math.round(activeSnap.windSpeed)} km/h
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Precipitation</div>
                      <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                        {activeSnap.precipitation.toFixed(1)} mm
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">Indian NAQI</div>
                      <div className={`font-mono font-semibold tabular-nums mt-0.5 ${activeSnap.indianAqi.colorClass}`}>
                        {activeSnap.indianAqi.aqi} · {activeSnap.indianAqi.category}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="py-6 text-sm text-slate-500 dark:text-slate-400">
                  Loading live station telemetry...
                </div>
              )}

              <button
                type="button"
                onClick={() => onOpenFullForecast(selectedLocation)}
                className="mt-5 w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 dark:bg-sky-500 text-white dark:text-slate-950 text-sm font-medium hover:opacity-90 transition-opacity"
              >
                <span>Open Full Forecast</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Map Legend */}
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800 p-4">
              <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2.5">
                {layer === 'temp' && 'Temperature Scale (°C)'}
                {layer === 'rain' && 'Precipitation & Cloud Cover'}
                {layer === 'wind' && 'Surface Wind Speed (km/h)'}
                {layer === 'aqi' && 'CPCB Indian National AQI'}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                {layer === 'temp' && (
                  <>
                    <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-blue-600" /> &lt;12° Cool</div>
                    <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-sky-600" /> 12–21° Mild</div>
                    <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-amber-600" /> 22–29° Warm</div>
                    <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-red-600" /> 30°+ Hot</div>
                  </>
                )}
                {layer === 'rain' && (
                  <>
                    <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-teal-600" /> Clear/Dry</div>
                    <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-slate-600" /> Overcast</div>
                    <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-sky-600" /> Light Rain</div>
                    <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-blue-700" /> Heavy Rain</div>
                  </>
                )}
                {layer === 'wind' && (
                  <>
                    <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-sky-600" /> &lt;18 Calm</div>
                    <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-amber-600" /> 18–29 Breezy</div>
                    <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-red-700" /> 30+ Strong</div>
                  </>
                )}
                {layer === 'aqi' && (
                  <>
                    <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-emerald-500" /> 0–50 Good</div>
                    <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-amber-500" /> 101–200 Mod</div>
                    <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-orange-500" /> 201–300 Poor</div>
                    <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm bg-rose-600" /> 301+ Severe</div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live All-India Extremes Strip */}
      {extremes && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onSelectLocation(extremes.warmest.loc)}
            className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors min-h-[44px]"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Warmest in India</span>
              <Flame className="w-4 h-4 text-orange-500" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {Math.round(extremes.warmest.snap.temperature)}°C
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 truncate">
              {extremes.warmest.loc.name}, {extremes.warmest.loc.state}
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectLocation(extremes.coolest.loc)}
            className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors min-h-[44px]"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Coolest in India</span>
              <Snowflake className="w-4 h-4 text-sky-500" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {Math.round(extremes.coolest.snap.temperature)}°C
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 truncate">
              {extremes.coolest.loc.name}, {extremes.coolest.loc.state}
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectLocation(extremes.windiest.loc)}
            className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors min-h-[44px]"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Windiest Station</span>
              <Wind className="w-4 h-4 text-teal-500" />
            </div>
            <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {Math.round(extremes.windiest.snap.windSpeed)} km/h
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 truncate">
              {extremes.windiest.loc.name}, {extremes.windiest.loc.state}
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectLocation(extremes.highestAqi.loc)}
            className="text-left rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors min-h-[44px]"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Highest Indian AQI</span>
              <Droplets className="w-4 h-4 text-amber-500" />
            </div>
            <div className={`mt-2 text-2xl font-bold font-mono tabular-nums ${extremes.highestAqi.snap.indianAqi.colorClass}`}>
              {extremes.highestAqi.snap.indianAqi.aqi}
            </div>
            <div className="text-xs text-slate-600 dark:text-slate-300 mt-1 truncate">
              {extremes.highestAqi.loc.name} · {extremes.highestAqi.snap.indianAqi.category}
            </div>
          </button>
        </div>
      )}
    </div>
  );
};
