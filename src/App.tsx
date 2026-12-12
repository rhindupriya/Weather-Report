import { useCallback, useEffect, useState } from 'react';
import {
  Compass,
  LayoutGrid,
  List,
  Map as MapIcon,
  Moon,
  RefreshCw,
  Sun,
  Wind,
} from 'lucide-react';
import { AirQualityTab } from './components/AirQualityTab';
import { CitiesDirectoryTab } from './components/CitiesDirectoryTab';
import { IndiaWeatherMap } from './components/IndiaWeatherMap';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OverviewTab } from './components/OverviewTab';
import { PWAInstallButton } from './components/PWAInstallButton';
import { INDIA_LOCATIONS, IndiaLocation } from './data/indiaLocations';
import {
  CitySnapshot,
  CityWeatherDetail,
  fetchAllIndiaSnapshots,
  fetchCityWeatherDetail,
  findNearestIndiaLocation,
  getCachedCityDetail,
  getCachedSnapshots,
  inferRegionFromCoords,
} from './services/weatherApi';

type ActiveTab = 'overview' | 'map' | 'cities' | 'aqi';

const SELECTED_LOCATION_KEY = 'mausam_selected_location_v1';
const FAVORITES_KEY = 'mausam_favorites_v1';
const THEME_KEY = 'mausam_theme_v1';

function loadInitialLocation(): IndiaLocation {
  try {
    const raw = localStorage.getItem(SELECTED_LOCATION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as IndiaLocation;
      if (parsed && typeof parsed.lat === 'number' && typeof parsed.lon === 'number') {
        return parsed;
      }
    }
  } catch {
    // fallback
  }
  return INDIA_LOCATIONS[0]; // New Delhi
}

function loadInitialFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // fallback
  }
  return ['new-delhi', 'mumbai', 'bengaluru'];
}

function loadInitialDark(): boolean {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // ignore
  }
  return typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: dark)').matches;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [selectedLocation, setSelectedLocation] = useState<IndiaLocation>(loadInitialLocation);
  const [favorites, setFavorites] = useState<string[]>(loadInitialFavorites);
  const [isDark, setIsDark] = useState<boolean>(loadInitialDark);

  const [snapshots, setSnapshots] = useState<Record<string, CitySnapshot>>(() =>
    getCachedSnapshots()
  );
  const [cityDetail, setCityDetail] = useState<CityWeatherDetail | null>(() =>
    getCachedCityDetail(loadInitialLocation().id)
  );
  const [detailLoading, setDetailLoading] = useState<boolean>(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [refreshingAll, setRefreshingAll] = useState<boolean>(false);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem(THEME_KEY, 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem(THEME_KEY, 'light');
    }
  }, [isDark]);

  // Persist selected location
  useEffect(() => {
    try {
      localStorage.setItem(SELECTED_LOCATION_KEY, JSON.stringify(selectedLocation));
    } catch {
      // ignore
    }
  }, [selectedLocation]);

  // Persist favorites
  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  const loadAllSnapshots = useCallback(async () => {
    setRefreshingAll(true);
    try {
      const fresh = await fetchAllIndiaSnapshots(INDIA_LOCATIONS);
      setSnapshots(fresh);
    } catch {
      // Keep cached snapshots if offline
    } finally {
      setRefreshingAll(false);
    }
  }, []);

  const loadSelectedDetail = useCallback(async (loc: IndiaLocation) => {
    const cached = getCachedCityDetail(loc.id);
    if (cached) {
      setCityDetail(cached);
    }
    setDetailLoading(true);
    setDetailError(null);
    try {
      const detail = await fetchCityWeatherDetail(loc);
      setCityDetail(detail);
    } catch {
      if (!cached) {
        setDetailError(`Unable to fetch live weather for ${loc.name}. Check your connection and retry.`);
      }
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAllSnapshots();
    const interval = setInterval(loadAllSnapshots, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [loadAllSnapshots]);

  useEffect(() => {
    loadSelectedDetail(selectedLocation);
  }, [selectedLocation, loadSelectedDetail]);

  const handleSelectLocation = (loc: IndiaLocation) => {
    setSelectedLocation(loc);
    setGeoStatus(null);
  };

  const handleSelectAndOpenOverview = (loc: IndiaLocation) => {
    setSelectedLocation(loc);
    setActiveTab('overview');
    setGeoStatus(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Location services are unavailable on this browser.');
      return;
    }

    setGeoStatus('Detecting location...');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        // Check if within India's approximate bounding box (lat 6..38, lon 67..98)
        const insideIndia =
          latitude >= 6.0 && latitude <= 38.0 && longitude >= 67.0 && longitude <= 98.5;

        if (!insideIndia) {
          const nearest = findNearestIndiaLocation(latitude, longitude);
          setSelectedLocation(nearest);
          setActiveTab('overview');
          setGeoStatus(`Outside India; showing ${nearest.name}`);
          return;
        }

        // Try matching a preset within ~0.25 deg, otherwise create live coordinate station
        const nearest = findNearestIndiaLocation(latitude, longitude);
        const distDeg = Math.hypot(nearest.lat - latitude, nearest.lon - longitude);
        if (distDeg < 0.25) {
          setSelectedLocation(nearest);
          setActiveTab('overview');
          setGeoStatus(`Located near ${nearest.name}`);
          return;
        }

        const customLoc: IndiaLocation = {
          id: `gps-${latitude.toFixed(2)}-${longitude.toFixed(2)}`,
          name: `My Location (${nearest.name} Area)`,
          state: nearest.state,
          region: inferRegionFromCoords(latitude, longitude),
          lat: latitude,
          lon: longitude,
        };
        setSelectedLocation(customLoc);
        setActiveTab('overview');
        setGeoStatus('Showing live GPS coordinates');
      },
      () => {
        setGeoStatus('Location permission denied.');
      },
      { enableHighAccuracy: false, timeout: 8000 }
    );
  };

  const handleManualRefresh = () => {
    loadAllSnapshots();
    loadSelectedDetail(selectedLocation);
  };

  const navItems: { id: ActiveTab; label: string; mobileLabel: string; icon: typeof LayoutGrid }[] = [
    { id: 'overview', label: 'Overview', mobileLabel: 'Today', icon: LayoutGrid },
    { id: 'map', label: 'India Map', mobileLabel: 'Map', icon: MapIcon },
    { id: 'cities', label: 'States & Cities', mobileLabel: 'Cities', icon: List },
    { id: 'aqi', label: 'Air Quality', mobileLabel: 'AQI', icon: Wind },
  ];

  return (
    <div className="min-h-screen bg-slate-100/80 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Desktop Top Bar (Strict 3-zone contract) */}
      <header className="hidden md:block sticky top-0 z-30 bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('overview');
            }}
            className="text-xl font-bold font-display tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            Mausam
          </a>

          <nav aria-label="Primary navigation" className="flex items-center gap-7">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'border-sky-600 text-slate-900 dark:border-sky-400 dark:text-white'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <PWAInstallButton />
          </div>
        </div>
      </header>

      {/* Mobile Top App Bar (<= 52px compact sticky header) */}
      <header className="md:hidden sticky top-0 z-30 h-[52px] px-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-3">
        <span className="text-lg font-bold font-display tracking-tight text-slate-900 dark:text-slate-100 shrink-0">
          Mausam
        </span>

        <span className="text-sm font-medium text-slate-600 dark:text-slate-300 truncate">
          {selectedLocation.name}
        </span>

        <button
          type="button"
          onClick={handleUseMyLocation}
          aria-label="Use my current location"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-sky-600 dark:text-sky-400 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
        >
          <Compass className="w-5 h-5" />
        </button>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-24 md:pb-12">
        {/* Workspace Utility Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleUseMyLocation}
              className="hidden md:inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700 transition-colors whitespace-nowrap"
            >
              <Compass className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              <span>My Location</span>
            </button>

            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={refreshingAll || detailLoading}
              className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700 transition-colors whitespace-nowrap disabled:opacity-60"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${refreshingAll || detailLoading ? 'animate-spin text-sky-600' : ''}`}
              />
              <span>Refresh Live</span>
            </button>

            {geoStatus && (
              <span className="text-xs text-slate-500 dark:text-slate-400">{geoStatus}</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="md:hidden">
              <PWAInstallButton compact />
            </div>

            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              className="inline-flex items-center gap-2 px-3 py-2 min-h-[40px] rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-700 transition-colors whitespace-nowrap"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{isDark ? 'Day' : 'Night'}</span>
            </button>
          </div>
        </div>

        {activeTab === 'overview' && (
          <OverviewTab
            detail={cityDetail}
            loading={detailLoading}
            error={detailError}
            snapshots={snapshots}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectLocation={handleSelectLocation}
            onRetry={() => loadSelectedDetail(selectedLocation)}
            onOpenAqiTab={() => setActiveTab('aqi')}
          />
        )}

        {activeTab === 'map' && (
          <IndiaWeatherMap
            snapshots={snapshots}
            selectedLocation={selectedLocation}
            onSelectLocation={handleSelectLocation}
            onOpenFullForecast={handleSelectAndOpenOverview}
          />
        )}

        {activeTab === 'cities' && (
          <CitiesDirectoryTab
            snapshots={snapshots}
            selectedLocation={selectedLocation}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onSelectLocation={handleSelectAndOpenOverview}
          />
        )}

        {activeTab === 'aqi' && (
          <AirQualityTab
            detail={cityDetail}
            snapshots={snapshots}
            onSelectLocation={handleSelectAndOpenOverview}
          />
        )}

        <footer className="mt-10 pt-6 border-t border-slate-200/70 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>Mausam · All-India Live Meteorological Observatory</span>
          <span>Live observations & forecasts via Open-Meteo · IST (UTC+05:30)</span>
        </footer>
      </main>

      {/* Mobile Bottom Thumb-Zone Tab Bar (64px) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-4 items-center"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`flex flex-col items-center justify-center min-h-[48px] transition-colors ${
                active
                  ? 'text-sky-600 dark:text-sky-400'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-[22px] h-[22px]" strokeWidth={active ? 2.4 : 1.8} />
              <span className="text-[11px] font-medium tracking-tight mt-0.5">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>

      <OfflineIndicator />
    </div>
  );
}
