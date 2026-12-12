import React, { useEffect, useMemo, useState } from 'react';
import { ChevronRight, MapPin, Search, Star, X } from 'lucide-react';
import { INDIA_LOCATIONS, INDIA_REGIONS, IndiaLocation, IndiaRegion } from '../data/indiaLocations';
import { CitySnapshot, searchIndianCities } from '../services/weatherApi';
import { decodeWmoCode } from '../utils/weatherHelpers';
import { WeatherGlyph } from './WeatherGlyph';

interface CitiesDirectoryTabProps {
  snapshots: Record<string, CitySnapshot>;
  selectedLocation: IndiaLocation;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onSelectLocation: (loc: IndiaLocation) => void;
}

export const CitiesDirectoryTab: React.FC<CitiesDirectoryTabProps> = ({
  snapshots,
  selectedLocation,
  favorites,
  onToggleFavorite,
  onSelectLocation,
}) => {
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState<'All' | IndiaRegion>('All');
  const [remoteResults, setRemoteResults] = useState<IndiaLocation[]>([]);
  const [searchingRemote, setSearchingRemote] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setRemoteResults([]);
      setSearchingRemote(false);
      return;
    }

    let cancelled = false;
    setSearchingRemote(true);
    const timer = setTimeout(async () => {
      try {
        const res = await searchIndianCities(trimmed);
        if (!cancelled) {
          setRemoteResults(res);
        }
      } catch {
        if (!cancelled) setRemoteResults([]);
      } finally {
        if (!cancelled) setSearchingRemote(false);
      }
    }, 320);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const localFiltered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return INDIA_LOCATIONS.filter((loc) => {
      const matchesRegion = region === 'All' || loc.region === region;
      if (!matchesRegion) return false;
      if (!q) return true;
      return (
        loc.name.toLowerCase().includes(q) ||
        loc.state.toLowerCase().includes(q) ||
        loc.region.toLowerCase().includes(q)
      );
    });
  }, [query, region]);

  const favoriteLocations = useMemo(() => {
    return favorites
      .map((id) => INDIA_LOCATIONS.find((l) => l.id === id))
      .filter((l): l is IndiaLocation => Boolean(l));
  }, [favorites]);

  const uniqueRemoteResults = useMemo(() => {
    const existingNames = new Set(localFiltered.map((l) => `${l.name.toLowerCase()}-${l.state.toLowerCase()}`));
    return remoteResults.filter(
      (r) => !existingNames.has(`${r.name.toLowerCase()}-${r.state.toLowerCase()}`)
    );
  }, [remoteResults, localFiltered]);

  return (
    <div className="space-y-6">
      {/* Search & Region Filter */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          States, Union Territories & Cities
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Search any city, town, or district across India for live conditions
        </p>

        <div className="relative mt-4">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search city or state (e.g., Nashik, Kochi, Gangtok, Bihar)..."
            aria-label="Search Indian cities and states"
            className="w-full min-h-[46px] pl-10 pr-10 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-1 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-4">
          {INDIA_REGIONS.map((reg) => (
            <button
              key={reg}
              type="button"
              onClick={() => setRegion(reg)}
              className={`px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                region === reg
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-sky-500 dark:text-slate-950 dark:border-sky-500'
                  : 'bg-transparent text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {reg === 'All' ? 'All Regions' : reg}
            </button>
          ))}
        </div>
      </section>

      {/* Live Geocoding Search Results */}
      {query.trim().length >= 2 && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              All-India Search Results
            </h3>
            {searchingRemote && (
              <span className="text-xs text-slate-500 dark:text-slate-400">Searching India...</span>
            )}
          </div>

          {uniqueRemoteResults.length === 0 && !searchingRemote ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-2">
              {localFiltered.length > 0
                ? 'Showing matching stations in the directory below.'
                : `No additional places found for "${query}".`}
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {uniqueRemoteResults.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => onSelectLocation(loc)}
                  className="w-full min-h-[56px] py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 px-2 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {loc.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {loc.state} · {loc.lat.toFixed(2)}°N, {loc.lon.toFixed(2)}°E
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-medium text-sky-600 dark:text-sky-400 inline-flex items-center gap-1 shrink-0">
                    Load Live <ChevronRight className="w-4 h-4" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Pinned / Favorite Cities */}
      {favoriteLocations.length > 0 && !query.trim() && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mb-3">
            Pinned Locations
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {favoriteLocations.map((loc) => {
              const snap = snapshots[loc.id];
              const info = snap ? decodeWmoCode(snap.weatherCode) : null;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => onSelectLocation(loc)}
                  className="text-left rounded-xl p-4 bg-slate-50 dark:bg-slate-950/50 border border-slate-200/70 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors min-h-[44px]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {loc.name}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {loc.state}
                      </div>
                    </div>
                    {info && snap && (
                      <WeatherGlyph category={info.category} isDay={snap.isDay} className="w-8 h-8 shrink-0" />
                    )}
                  </div>
                  <div className="mt-3 flex items-baseline justify-between">
                    <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {snap ? `${Math.round(snap.temperature)}°C` : '--'}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                      {snap ? `AQI ${snap.indianAqi.aqi}` : ''}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Full All-India Stations Directory */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-6">
        <div className="flex items-baseline justify-between mb-3">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Indian State Capitals & Hubs
          </h3>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {localFiltered.length} stations
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {localFiltered.map((loc) => {
            const snap = snapshots[loc.id];
            const info = snap ? decodeWmoCode(snap.weatherCode) : null;
            const isSelected = loc.id === selectedLocation.id;
            const isFav = favorites.includes(loc.id);

            return (
              <div
                key={loc.id}
                className={`py-2.5 flex items-center justify-between gap-3 ${
                  isSelected ? 'bg-sky-50/70 dark:bg-sky-950/30 -mx-2 px-2 rounded-xl' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectLocation(loc)}
                  className="flex items-center gap-3 flex-1 min-w-0 min-h-[48px] text-left"
                >
                  <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                    {info && snap ? (
                      <WeatherGlyph category={info.category} isDay={snap.isDay} className="w-6 h-6" />
                    ) : (
                      <MapPin className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {loc.name}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {loc.state} · {info ? info.shortLabel : loc.region}
                    </div>
                  </div>
                </button>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectLocation(loc)}
                    className="text-right min-h-[44px] px-2 flex flex-col justify-center"
                  >
                    <span className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {snap ? `${Math.round(snap.temperature)}°` : '--'}
                    </span>
                    <span className={`text-[11px] font-mono tabular-nums ${snap ? snap.indianAqi.colorClass : 'text-slate-400'}`}>
                      {snap ? `AQI ${snap.indianAqi.aqi}` : ''}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavorite(loc.id)}
                    aria-label={isFav ? `Unpin ${loc.name}` : `Pin ${loc.name}`}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-amber-500 transition-colors"
                  >
                    <Star className={`w-4 h-4 ${isFav ? 'fill-amber-400 text-amber-400' : ''}`} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
