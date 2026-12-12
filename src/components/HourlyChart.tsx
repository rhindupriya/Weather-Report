import React from 'react';
import { Droplets } from 'lucide-react';
import { HourlyPoint } from '../services/weatherApi';
import { decodeWmoCode, formatIstTime } from '../utils/weatherHelpers';
import { WeatherGlyph } from './WeatherGlyph';

interface HourlyChartProps {
  hourly: HourlyPoint[];
}

export const HourlyChart: React.FC<HourlyChartProps> = ({ hourly }) => {
  if (hourly.length === 0) return null;

  const temps = hourly.map((h) => h.temperature);
  const minT = Math.min(...temps);
  const maxT = Math.max(...temps);
  const rangeT = Math.max(1, maxT - minT);

  const svgWidth = Math.max(640, hourly.length * 64);
  const svgHeight = 84;
  const padX = 28;
  const padY = 16;

  const points = hourly.map((h, i) => {
    const x = padX + (i / Math.max(1, hourly.length - 1)) * (svgWidth - padX * 2);
    const y = padY + (1 - (h.temperature - minT) / rangeT) * (svgHeight - padY * 2);
    return { x, y, temp: h.temperature };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${svgHeight} L ${points[0].x.toFixed(1)} ${svgHeight} Z`;

  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6">
      <div className="flex items-baseline justify-between gap-4 mb-4">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          24-Hour Outlook
        </h2>
        <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          IST · {Math.round(minT)}° to {Math.round(maxT)}°C
        </span>
      </div>

      <div className="overflow-x-auto no-scrollbar pb-1">
        <div style={{ minWidth: `${Math.max(680, hourly.length * 62)}px` }}>
          <svg
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="w-full h-20 overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0284C7" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#0284C7" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <path d={areaPath} fill="url(#tempAreaGrad)" />
            <path
              d={linePath}
              fill="none"
              stroke="#0284C7"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {points.map((p, idx) => (
              <circle
                key={hourly[idx].time}
                cx={p.x}
                cy={p.y}
                r={idx === 0 ? 4 : 2.5}
                className={idx === 0 ? 'fill-sky-600 dark:fill-sky-400' : 'fill-sky-500/70'}
              />
            ))}
          </svg>

          <div className="grid gap-1.5 mt-2" style={{ gridTemplateColumns: `repeat(${hourly.length}, minmax(0, 1fr))` }}>
            {hourly.map((point, idx) => {
              const info = decodeWmoCode(point.weatherCode);
              return (
                <div
                  key={point.time}
                  className={`flex flex-col items-center py-2.5 px-1 rounded-xl text-center ${
                    idx === 0
                      ? 'bg-sky-50 dark:bg-sky-950/50 border border-sky-200/80 dark:border-sky-800/60'
                      : ''
                  }`}
                >
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {idx === 0 ? 'Now' : formatIstTime(point.time)}
                  </span>
                  <WeatherGlyph
                    category={info.category}
                    isDay={point.isDay}
                    className="w-7 h-7 my-1.5"
                  />
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
                    {Math.round(point.temperature)}°
                  </span>
                  <span className="mt-1 inline-flex items-center gap-0.5 text-[10px] text-sky-600 dark:text-sky-400 font-mono tabular-nums">
                    <Droplets className="w-2.5 h-2.5" />
                    {point.precipitationProbability}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
