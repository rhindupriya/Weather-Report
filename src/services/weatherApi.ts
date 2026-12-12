import { INDIA_LOCATIONS, IndiaLocation } from '../data/indiaLocations';
import { computeIndianNAQI, IndianAqiResult } from '../utils/weatherHelpers';

export interface CitySnapshot {
  locationId: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  precipitation: number;
  pressure: number;
  cloudCover: number;
  weatherCode: number;
  isDay: boolean;
  indianAqi: IndianAqiResult;
  pm25: number | null;
  pm10: number | null;
  updatedAt: number;
}

export interface HourlyPoint {
  time: string;
  temperature: number;
  precipitationProbability: number;
  precipitation: number;
  weatherCode: number;
  windSpeed: number;
  uvIndex: number;
  isDay: boolean;
}

export interface DailyPoint {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  sunrise: string;
  sunset: string;
  uvIndexMax: number;
  precipitationSum: number;
  precipitationProbMax: number;
  windSpeedMax: number;
}

export interface CityWeatherDetail {
  location: IndiaLocation;
  current: {
    temperature: number;
    feelsLike: number;
    humidity: number;
    dewPoint: number;
    precipitation: number;
    weatherCode: number;
    cloudCover: number;
    pressure: number;
    windSpeed: number;
    windDirection: number;
    windGusts: number;
    visibilityKm: number;
    isDay: boolean;
    uvIndex: number;
  };
  airQuality: {
    indianAqi: IndianAqiResult;
    pm25: number | null;
    pm10: number | null;
    no2: number | null;
    o3: number | null;
    so2: number | null;
    coUg: number | null;
  };
  hourly: HourlyPoint[];
  daily: DailyPoint[];
  fetchedAt: number;
}

const SNAPSHOTS_CACHE_KEY = 'mausam_all_india_snapshots_v1';
const DETAIL_CACHE_PREFIX = 'mausam_city_detail_v1_';

export function getCachedSnapshots(): Record<string, CitySnapshot> {
  try {
    const raw = localStorage.getItem(SNAPSHOTS_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getCachedCityDetail(locationId: string): CityWeatherDetail | null {
  try {
    const raw = localStorage.getItem(`${DETAIL_CACHE_PREFIX}${locationId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function fetchAllIndiaSnapshots(
  locations: IndiaLocation[] = INDIA_LOCATIONS
): Promise<Record<string, CitySnapshot>> {
  const lats = locations.map((l) => l.lat.toFixed(4)).join(',');
  const lons = locations.map((l) => l.lon.toFixed(4)).join(',');

  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m&timezone=Asia%2FKolkata`;
  const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lons}&current=pm10,pm2_5,nitrogen_dioxide,ozone,sulphur_dioxide,carbon_monoxide&timezone=Asia%2FKolkata`;

  const [weatherRes, aqiRes] = await Promise.all([
    fetch(weatherUrl),
    fetch(aqiUrl).catch(() => null),
  ]);

  if (!weatherRes.ok) {
    throw new Error(`Weather network error (${weatherRes.status})`);
  }

  const weatherJson = await weatherRes.json();
  const weatherList = Array.isArray(weatherJson) ? weatherJson : [weatherJson];

  let aqiList: any[] = [];
  if (aqiRes && aqiRes.ok) {
    const aqiJson = await aqiRes.json();
    aqiList = Array.isArray(aqiJson) ? aqiJson : [aqiJson];
  }

  const now = Date.now();
  const result: Record<string, CitySnapshot> = {};

  locations.forEach((loc, i) => {
    const w = weatherList[i]?.current;
    const a = aqiList[i]?.current;
    if (!w) return;

    const pm25 = typeof a?.pm2_5 === 'number' ? a.pm2_5 : null;
    const pm10 = typeof a?.pm10 === 'number' ? a.pm10 : null;
    const indianAqi = computeIndianNAQI({
      pm25,
      pm10,
      no2: typeof a?.nitrogen_dioxide === 'number' ? a.nitrogen_dioxide : null,
      o3: typeof a?.ozone === 'number' ? a.ozone : null,
      so2: typeof a?.sulphur_dioxide === 'number' ? a.sulphur_dioxide : null,
      coUg: typeof a?.carbon_monoxide === 'number' ? a.carbon_monoxide : null,
    });

    result[loc.id] = {
      locationId: loc.id,
      temperature: w.temperature_2m,
      feelsLike: w.apparent_temperature,
      humidity: w.relative_humidity_2m,
      windSpeed: w.wind_speed_10m,
      windDirection: w.wind_direction_10m,
      precipitation: w.precipitation ?? 0,
      pressure: w.surface_pressure,
      cloudCover: w.cloud_cover,
      weatherCode: w.weather_code,
      isDay: w.is_day === 1,
      indianAqi,
      pm25,
      pm10,
      updatedAt: now,
    };
  });

  try {
    localStorage.setItem(SNAPSHOTS_CACHE_KEY, JSON.stringify(result));
  } catch {
    // Ignore storage quota errors
  }

  return result;
}

export async function fetchCityWeatherDetail(location: IndiaLocation): Promise<CityWeatherDetail> {
  const lat = location.lat.toFixed(4);
  const lon = location.lon.toFixed(4);

  const weatherUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,dew_point_2m,visibility` +
    `&hourly=temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,uv_index,is_day` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max` +
    `&timezone=Asia%2FKolkata&forecast_days=7`;

  const aqiUrl =
    `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}` +
    `&current=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone,uv_index` +
    `&timezone=Asia%2FKolkata`;

  const [weatherRes, aqiRes] = await Promise.all([
    fetch(weatherUrl),
    fetch(aqiUrl).catch(() => null),
  ]);

  if (!weatherRes.ok) {
    throw new Error(`Failed to load forecast for ${location.name}`);
  }

  const wJson = await weatherRes.json();
  const aJson = aqiRes && aqiRes.ok ? await aqiRes.json() : null;

  const cur = wJson.current;
  const hourlyRaw = wJson.hourly;
  const dailyRaw = wJson.daily;
  const aCur = aJson?.current;

  // Slice hourly points starting from current IST hour for next 24 hours
  const currentTimeStr: string = cur?.time ?? '';
  const times: string[] = hourlyRaw?.time ?? [];
  let startIndex = times.findIndex((t) => t >= currentTimeStr.slice(0, 13));
  if (startIndex < 0) startIndex = 0;

  const hourly: HourlyPoint[] = [];
  for (let i = startIndex; i < Math.min(startIndex + 24, times.length); i++) {
    hourly.push({
      time: times[i],
      temperature: hourlyRaw.temperature_2m[i],
      precipitationProbability: hourlyRaw.precipitation_probability[i] ?? 0,
      precipitation: hourlyRaw.precipitation[i] ?? 0,
      weatherCode: hourlyRaw.weather_code[i],
      windSpeed: hourlyRaw.wind_speed_10m[i],
      uvIndex: hourlyRaw.uv_index[i] ?? 0,
      isDay: hourlyRaw.is_day[i] === 1,
    });
  }

  const dailyDates: string[] = dailyRaw?.time ?? [];
  const daily: DailyPoint[] = dailyDates.map((date, idx) => ({
    date,
    weatherCode: dailyRaw.weather_code[idx],
    tempMax: dailyRaw.temperature_2m_max[idx],
    tempMin: dailyRaw.temperature_2m_min[idx],
    sunrise: dailyRaw.sunrise[idx],
    sunset: dailyRaw.sunset[idx],
    uvIndexMax: dailyRaw.uv_index_max[idx] ?? 0,
    precipitationSum: dailyRaw.precipitation_sum[idx] ?? 0,
    precipitationProbMax: dailyRaw.precipitation_probability_max[idx] ?? 0,
    windSpeedMax: dailyRaw.wind_speed_10m_max[idx] ?? 0,
  }));

  const pm25 = typeof aCur?.pm2_5 === 'number' ? aCur.pm2_5 : null;
  const pm10 = typeof aCur?.pm10 === 'number' ? aCur.pm10 : null;
  const no2 = typeof aCur?.nitrogen_dioxide === 'number' ? aCur.nitrogen_dioxide : null;
  const o3 = typeof aCur?.ozone === 'number' ? aCur.ozone : null;
  const so2 = typeof aCur?.sulphur_dioxide === 'number' ? aCur.sulphur_dioxide : null;
  const coUg = typeof aCur?.carbon_monoxide === 'number' ? aCur.carbon_monoxide : null;

  const indianAqi = computeIndianNAQI({ pm25, pm10, no2, o3, so2, coUg });
  const currentUv = typeof aCur?.uv_index === 'number'
    ? aCur.uv_index
    : hourly[0]?.uvIndex ?? 0;

  const detail: CityWeatherDetail = {
    location,
    current: {
      temperature: cur.temperature_2m,
      feelsLike: cur.apparent_temperature,
      humidity: cur.relative_humidity_2m,
      dewPoint: cur.dew_point_2m ?? cur.temperature_2m - 4,
      precipitation: cur.precipitation ?? 0,
      weatherCode: cur.weather_code,
      cloudCover: cur.cloud_cover ?? 0,
      pressure: cur.surface_pressure,
      windSpeed: cur.wind_speed_10m,
      windDirection: cur.wind_direction_10m,
      windGusts: cur.wind_gusts_10m ?? cur.wind_speed_10m,
      visibilityKm: typeof cur.visibility === 'number' ? cur.visibility / 1000 : 10,
      isDay: cur.is_day === 1,
      uvIndex: currentUv,
    },
    airQuality: {
      indianAqi,
      pm25,
      pm10,
      no2,
      o3,
      so2,
      coUg,
    },
    hourly,
    daily,
    fetchedAt: Date.now(),
  };

  try {
    localStorage.setItem(`${DETAIL_CACHE_PREFIX}${location.id}`, JSON.stringify(detail));
  } catch {
    // Ignore cache write errors
  }

  return detail;
}

export async function searchIndianCities(query: string): Promise<IndiaLocation[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=15&language=en&format=json&countryCode=IN`;
  const res = await fetch(url);
  if (!res.ok) return [];

  const data = await res.json();
  const results: any[] = data?.results ?? [];

  return results
    .filter((item) => item.country_code === 'IN')
    .map((item) => ({
      id: `geo-${item.id}`,
      name: item.name,
      state: item.admin1 || 'India',
      region: inferRegionFromCoords(item.latitude, item.longitude),
      lat: item.latitude,
      lon: item.longitude,
    }));
}

export function inferRegionFromCoords(lat: number, lon: number): IndiaLocation['region'] {
  if (lon > 91.5 && lat < 14.5) return 'Islands';
  if (lon < 74.5 && lat < 12.5) return 'Islands';
  if (lon >= 88.0 && lat >= 22.0 && lon > 89.5) return 'Northeast';
  if (lat >= 25.0 && lon >= 70.0 && lon <= 84.5) return 'North';
  if (lat >= 21.0 && lat <= 25.5 && lon >= 74.0 && lon <= 84.5) return 'Central';
  if (lon < 76.5 && lat >= 15.0 && lat < 25.0) return 'West';
  if (lon >= 83.5 && lat >= 19.0 && lat <= 27.5) return 'East';
  return 'South';
}

export function findNearestIndiaLocation(lat: number, lon: number): IndiaLocation {
  let nearest = INDIA_LOCATIONS[0];
  let bestDist = Infinity;

  for (const loc of INDIA_LOCATIONS) {
    const dLat = loc.lat - lat;
    const dLon = loc.lon - lon;
    const distSq = dLat * dLat + dLon * dLon;
    if (distSq < bestDist) {
      bestDist = distSq;
      nearest = loc;
    }
  }
  return nearest;
}
