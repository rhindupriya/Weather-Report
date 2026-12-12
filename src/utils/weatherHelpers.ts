export type SkyCategory =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'rain'
  | 'storm'
  | 'snow';

export interface WeatherCodeInfo {
  label: string;
  shortLabel: string;
  category: SkyCategory;
}

export function decodeWmoCode(code: number): WeatherCodeInfo {
  switch (code) {
    case 0:
      return { label: 'Clear Sky', shortLabel: 'Clear', category: 'clear' };
    case 1:
      return { label: 'Mainly Clear', shortLabel: 'Mostly Clear', category: 'clear' };
    case 2:
      return { label: 'Partly Cloudy', shortLabel: 'Partly Cloudy', category: 'partly-cloudy' };
    case 3:
      return { label: 'Overcast', shortLabel: 'Overcast', category: 'cloudy' };
    case 45:
      return { label: 'Fog & Haze', shortLabel: 'Fog', category: 'fog' };
    case 48:
      return { label: 'Rime Fog', shortLabel: 'Dense Fog', category: 'fog' };
    case 51:
      return { label: 'Light Drizzle', shortLabel: 'Drizzle', category: 'rain' };
    case 53:
      return { label: 'Moderate Drizzle', shortLabel: 'Drizzle', category: 'rain' };
    case 55:
      return { label: 'Dense Drizzle', shortLabel: 'Heavy Drizzle', category: 'rain' };
    case 56:
    case 57:
      return { label: 'Freezing Drizzle', shortLabel: 'Freezing', category: 'snow' };
    case 61:
      return { label: 'Light Rain', shortLabel: 'Light Rain', category: 'rain' };
    case 63:
      return { label: 'Moderate Rain', shortLabel: 'Rain', category: 'rain' };
    case 65:
      return { label: 'Heavy Rain', shortLabel: 'Heavy Rain', category: 'rain' };
    case 66:
    case 67:
      return { label: 'Freezing Rain', shortLabel: 'Freezing Rain', category: 'snow' };
    case 71:
      return { label: 'Light Snowfall', shortLabel: 'Light Snow', category: 'snow' };
    case 73:
      return { label: 'Moderate Snowfall', shortLabel: 'Snow', category: 'snow' };
    case 75:
    case 77:
      return { label: 'Heavy Snowfall', shortLabel: 'Heavy Snow', category: 'snow' };
    case 80:
      return { label: 'Slight Rain Showers', shortLabel: 'Showers', category: 'rain' };
    case 81:
      return { label: 'Moderate Showers', shortLabel: 'Showers', category: 'rain' };
    case 82:
      return { label: 'Violent Rain Showers', shortLabel: 'Heavy Showers', category: 'storm' };
    case 85:
    case 86:
      return { label: 'Snow Showers', shortLabel: 'Snow Showers', category: 'snow' };
    case 95:
      return { label: 'Thunderstorm', shortLabel: 'Thunderstorm', category: 'storm' };
    case 96:
    case 99:
      return { label: 'Thunderstorm & Hail', shortLabel: 'Severe Storm', category: 'storm' };
    default:
      return { label: 'Variable Skies', shortLabel: 'Variable', category: 'partly-cloudy' };
  }
}

export function formatCompassDirection(degrees: number): string {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const idx = Math.round(((degrees % 360) + 360) % 360 / 22.5) % 16;
  return dirs[idx];
}

export type IndianAqiCategory =
  | 'Good'
  | 'Satisfactory'
  | 'Moderate'
  | 'Poor'
  | 'Very Poor'
  | 'Severe';

export interface IndianAqiResult {
  aqi: number;
  category: IndianAqiCategory;
  dominantPollutant: string;
  guidance: string;
  colorClass: string;
  barColor: string;
}

type Breakpoint = [number, number, number, number];

function calcSubIndex(val: number, bps: Breakpoint[]): number {
  if (!Number.isFinite(val) || val < 0) return 0;
  for (const [cLow, cHigh, iLow, iHigh] of bps) {
    if (val <= cHigh) {
      return Math.round(((iHigh - iLow) / (cHigh - cLow)) * (val - cLow) + iLow);
    }
  }
  return 500;
}

const PM25_BPS: Breakpoint[] = [
  [0, 30, 0, 50],
  [30.01, 60, 51, 100],
  [60.01, 90, 101, 200],
  [90.01, 120, 201, 300],
  [120.01, 250, 301, 400],
  [250.01, 500, 401, 500],
];

const PM10_BPS: Breakpoint[] = [
  [0, 50, 0, 50],
  [50.01, 100, 51, 100],
  [100.01, 250, 101, 200],
  [250.01, 350, 201, 300],
  [350.01, 430, 301, 400],
  [430.01, 700, 401, 500],
];

const NO2_BPS: Breakpoint[] = [
  [0, 40, 0, 50],
  [40.01, 80, 51, 100],
  [80.01, 180, 101, 200],
  [180.01, 280, 201, 300],
  [280.01, 400, 301, 400],
  [400.01, 800, 401, 500],
];

const O3_BPS: Breakpoint[] = [
  [0, 50, 0, 50],
  [50.01, 100, 51, 100],
  [100.01, 168, 101, 200],
  [168.01, 208, 201, 300],
  [208.01, 748, 301, 400],
  [748.01, 1200, 401, 500],
];

const SO2_BPS: Breakpoint[] = [
  [0, 40, 0, 50],
  [40.01, 80, 51, 100],
  [80.01, 380, 101, 200],
  [380.01, 800, 201, 300],
  [800.01, 1600, 301, 400],
  [1600.01, 2500, 401, 500],
];

const CO_MG_BPS: Breakpoint[] = [
  [0, 1.0, 0, 50],
  [1.01, 2.0, 51, 100],
  [2.01, 10, 101, 200],
  [10.01, 17, 201, 300],
  [17.01, 34, 301, 400],
  [34.01, 60, 401, 500],
];

export function computeIndianNAQI(pollutants: {
  pm25?: number | null;
  pm10?: number | null;
  no2?: number | null;
  o3?: number | null;
  so2?: number | null;
  coUg?: number | null;
}): IndianAqiResult {
  const candidates: { name: string; value: number }[] = [];
  if (pollutants.pm25 != null) candidates.push({ name: 'PM2.5', value: calcSubIndex(pollutants.pm25, PM25_BPS) });
  if (pollutants.pm10 != null) candidates.push({ name: 'PM10', value: calcSubIndex(pollutants.pm10, PM10_BPS) });
  if (pollutants.no2 != null) candidates.push({ name: 'NO₂', value: calcSubIndex(pollutants.no2, NO2_BPS) });
  if (pollutants.o3 != null) candidates.push({ name: 'O₃', value: calcSubIndex(pollutants.o3, O3_BPS) });
  if (pollutants.so2 != null) candidates.push({ name: 'SO₂', value: calcSubIndex(pollutants.so2, SO2_BPS) });
  if (pollutants.coUg != null) candidates.push({ name: 'CO', value: calcSubIndex(pollutants.coUg / 1000, CO_MG_BPS) });

  let best = { name: 'PM2.5', value: 0 };
  for (const c of candidates) {
    if (c.value > best.value) best = c;
  }

  const aqi = Math.max(0, Math.min(500, best.value));

  if (aqi <= 50) {
    return {
      aqi,
      category: 'Good',
      dominantPollutant: best.name,
      guidance: 'Minimal health impact. Ideal conditions for outdoor exercise and travel.',
      colorClass: 'text-emerald-700 dark:text-emerald-400',
      barColor: '#10B981',
    };
  }
  if (aqi <= 100) {
    return {
      aqi,
      category: 'Satisfactory',
      dominantPollutant: best.name,
      guidance: 'Acceptable air quality; minor breathing discomfort possible for unusually sensitive people.',
      colorClass: 'text-lime-700 dark:text-lime-400',
      barColor: '#84CC16',
    };
  }
  if (aqi <= 200) {
    return {
      aqi,
      category: 'Moderate',
      dominantPollutant: best.name,
      guidance: 'Breathing discomfort possible for individuals with asthma, lung, or heart conditions.',
      colorClass: 'text-amber-700 dark:text-amber-400',
      barColor: '#F59E0B',
    };
  }
  if (aqi <= 300) {
    return {
      aqi,
      category: 'Poor',
      dominantPollutant: best.name,
      guidance: 'Prolonged outdoor exertion may cause respiratory discomfort; consider wearing an N95 mask.',
      colorClass: 'text-orange-700 dark:text-orange-400',
      barColor: '#F97316',
    };
  }
  if (aqi <= 400) {
    return {
      aqi,
      category: 'Very Poor',
      dominantPollutant: best.name,
      guidance: 'Respiratory illness risk on prolonged exposure. Limit strenuous outdoor activity.',
      colorClass: 'text-rose-700 dark:text-rose-400',
      barColor: '#E11D48',
    };
  }
  return {
    aqi,
    category: 'Severe',
    dominantPollutant: best.name,
    guidance: 'Health impact even on healthy individuals. Stay indoors and keep air filtration active.',
    colorClass: 'text-red-800 dark:text-red-400',
    barColor: '#991B1B',
  };
}

export interface WeatherAdvisory {
  id: string;
  level: 'warning' | 'watch' | 'info';
  title: string;
  detail: string;
}

export function deriveLiveAdvisories(params: {
  tempC: number;
  feelsLikeC: number;
  windGustsKmh: number;
  precipitationMm: number;
  weatherCode: number;
  uvIndex: number;
  indianAqi: number;
}): WeatherAdvisory[] {
  const advisories: WeatherAdvisory[] = [];

  if (params.tempC >= 40 || params.feelsLikeC >= 43) {
    advisories.push({
      id: 'heatwave',
      level: 'warning',
      title: 'Extreme Heat Advisory',
      detail: `Observed ${Math.round(params.tempC)}°C (feels like ${Math.round(params.feelsLikeC)}°C). Avoid direct midday sun between 12:00 and 15:30 IST and stay hydrated.`,
    });
  } else if (params.tempC <= 4) {
    advisories.push({
      id: 'coldwave',
      level: 'warning',
      title: 'Cold Wave & Frost Watch',
      detail: `Temperature has dropped to ${Math.round(params.tempC)}°C. Layer warmly and watch for early-morning fog or surface frost.`,
    });
  }

  if (params.weatherCode >= 95) {
    advisories.push({
      id: 'thunderstorm',
      level: 'warning',
      title: 'Active Thunderstorm Alert',
      detail: 'Convective thunderstorm activity detected in the area. Seek shelter indoors away from open fields and tall trees.',
    });
  } else if (params.precipitationMm >= 7.5 || params.weatherCode === 65 || params.weatherCode === 82) {
    advisories.push({
      id: 'heavy-rain',
      level: 'watch',
      title: 'Heavy Rainfall Advisory',
      detail: `Active rainfall (${params.precipitationMm.toFixed(1)} mm/h). Allow extra travel time and watch for waterlogging in low-lying stretches.`,
    });
  }

  if (params.windGustsKmh >= 45) {
    advisories.push({
      id: 'gusts',
      level: 'watch',
      title: 'Strong Wind Gusts',
      detail: `Gusts reaching ${Math.round(params.windGustsKmh)} km/h. Secure loose outdoor items and exercise caution on highways and coastal roads.`,
    });
  }

  if (params.indianAqi > 200) {
    advisories.push({
      id: 'aqi',
      level: params.indianAqi > 300 ? 'warning' : 'watch',
      title: 'Elevated Air Pollution Advisory',
      detail: `Indian NAQI is ${params.indianAqi}. Sensitive groups should reduce outdoor exertion and use protective masks outdoors.`,
    });
  }

  if (params.uvIndex >= 8) {
    advisories.push({
      id: 'uv',
      level: 'info',
      title: 'High UV Radiation',
      detail: `Peak UV index is ${params.uvIndex.toFixed(1)}. Use SPF 30+ sun protection and sunglasses during daylight hours.`,
    });
  }

  return advisories;
}

export function formatIstTime(isoString?: string): string {
  if (!isoString) return '--:--';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) {
    // Handle YYYY-MM-DDTHH:MM without timezone offset returned by Open-Meteo in Asia/Kolkata
    const match = isoString.match(/T(\d{2}:\d{2})/);
    return match ? match[1] : '--:--';
  }
  const match = isoString.match(/T(\d{2}:\d{2})/);
  if (match && !isoString.endsWith('Z')) {
    return match[1];
  }
  return d.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function formatIstDayLabel(dateStr: string, index: number): string {
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';
  const d = new Date(`${dateStr}T00:00:00+05:30`);
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function formatRelativeTime(timestampMs: number): string {
  const diffSec = Math.max(0, Math.round((Date.now() - timestampMs) / 1000));
  if (diffSec < 60) return 'Just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ago`;
}
