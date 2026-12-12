import React, { useMemo, useState } from 'react';
import { INDIA_LOCATIONS, IndiaLocation } from '../data/indiaLocations';
import { CitySnapshot, CityWeatherDetail } from '../services/weatherApi';

interface AirQualityTabProps {
  detail: CityWeatherDetail | null;
  snapshots: Record<string, CitySnapshot>;
  onSelectLocation: (loc: IndiaLocation) => void;
}

export const AirQualityTab: React.FC<AirQualityTabProps> = ({
  detail,
  snapshots,
  onSelectLocation,
}) => {
  const [sortOrder, setSortOrder] = useState<'highest' | 'cleanest'>('highest');

  const rankedCities = useMemo(() => {
    const list = INDIA_LOCATIONS.map((loc) => ({
      loc,
      snap: snapshots[loc.id],
    })).filter((item): item is { loc: IndiaLocation; snap: CitySnapshot } => Boolean(item.snap));

    list.sort((a, b) =>
      sortOrder === 'highest'
        ? b.snap.indianAqi.aqi - a.snap.indianAqi.aqi
        : a.snap.indianAqi.aqi - b.snap.indianAqi.aqi
    );
    return list;
  }, [snapshots, sortOrder]);

  const aqi = detail?.airQuality;

  const pollutants = aqi
    ? [
        { label: 'PM2.5', value: aqi.pm25, unit: 'µg/m³', limit: 'Safe ≤ 60' },
        { label: 'PM10', value: aqi.pm10, unit: 'µg/m³', limit: 'Safe ≤ 100' },
        { label: 'NO₂', value: aqi.no2, unit: 'µg/m³', limit: 'Safe ≤ 80' },
        { label: 'O₃', value: aqi.o3, unit: 'µg/m³', limit: 'Safe ≤ 100' },
        { label: 'SO₂', value: aqi.so2, unit: 'µg/m³', limit: 'Safe ≤ 80' },
        {
          label: 'CO',
          value: aqi.coUg != null ? Number((aqi.coUg / 1000).toFixed(2)) : null,
          unit: 'mg/m³',
          limit: 'Safe ≤ 2.0',
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Selected City Indian NAQI Breakdown */}
      {detail && aqi && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                CPCB National Air Quality Index · {detail.location.state}
              </div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                {detail.location.name} Air Quality
              </h2>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {aqi.indianAqi.aqi}
              </span>
              <span className={`text-base font-semibold ${aqi.indianAqi.colorClass}`}>
                {aqi.indianAqi.category}
              </span>
            </div>
          </div>

          <div className="mt-5">
            <div className="h-2.5 w-full rounded-full bg-gradient-to-r from-emerald-500 via-amber-500 via-orange-500 to-rose-700 relative">
              <div
                className="w-3.5 h-3.5 rounded-full bg-white border-2 border-slate-900 dark:border-white shadow-sm absolute top-1/2 -translate-y-1/2 -translate-x-1/2"
                style={{
                  left: `${Math.min(98, Math.max(2, (aqi.indianAqi.aqi / 500) * 100))}%`,
                }}
              />
            </div>
            <div className="flex justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1.5">
              <span>0 Good</span>
              <span>100 Satisfactory</span>
              <span>200 Moderate</span>
              <span>300 Poor</span>
              <span>400+ Severe</span>
            </div>
          </div>

          <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
            Primary driver: <strong className="text-slate-900 dark:text-slate-100">{aqi.indianAqi.dominantPollutant}</strong>. {aqi.indianAqi.guidance}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6">
            {pollutants.map((p) => (
              <div
                key={p.label}
                className="rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/70 dark:border-slate-800 p-3.5"
              >
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {p.label}
                </div>
                <div className="mt-1.5 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {p.value != null ? p.value.toFixed(p.label === 'CO' ? 2 : 1) : '--'}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                  {p.unit} · {p.limit}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* All-India Live AQI Leaderboard */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              All-India Live AQI Monitor
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tap any station to inspect full weather & air quality
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start">
            <button
              type="button"
              onClick={() => setSortOrder('highest')}
              className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg transition-colors ${
                sortOrder === 'highest'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Most Polluted
            </button>
            <button
              type="button"
              onClick={() => setSortOrder('cleanest')}
              className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg transition-colors ${
                sortOrder === 'cleanest'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Cleanest Air
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {rankedCities.map(({ loc, snap }, idx) => (
            <button
              key={loc.id}
              type="button"
              onClick={() => onSelectLocation(loc)}
              className="w-full py-3 min-h-[56px] flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 px-2 rounded-xl transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-6 text-xs font-mono text-slate-400 tabular-nums shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {loc.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {loc.state} · PM2.5 {snap.pm25 != null ? `${snap.pm25.toFixed(0)} µg/m³` : '--'}
                  </div>
                </div>
              </div>

              <div className="text-right shrink-0">
                <div className={`text-base font-bold font-mono tabular-nums ${snap.indianAqi.colorClass}`}>
                  {snap.indianAqi.aqi}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {snap.indianAqi.category}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
