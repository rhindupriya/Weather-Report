import React from 'react';
import { SkyCategory } from '../utils/weatherHelpers';

interface WeatherGlyphProps {
  category: SkyCategory;
  isDay?: boolean;
  className?: string;
}

export const WeatherGlyph: React.FC<WeatherGlyphProps> = ({
  category,
  isDay = true,
  className = 'w-8 h-8',
}) => {
  if (category === 'clear') {
    if (!isDay) {
      return (
        <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
          <path
            d="M32.5 29.8A13 13 0 0 1 18.2 15.5a13.1 13.1 0 0 1 1.1-5.2A14 14 0 1 0 37.7 28.7a13.1 13.1 0 0 1-5.2 1.1Z"
            fill="#FBBF24"
            stroke="#F59E0B"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="34" cy="14" r="1.8" fill="#FDE68A" />
          <circle cx="38" cy="20" r="1.2" fill="#FDE68A" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <circle cx="24" cy="24" r="9.5" fill="#F59E0B" />
        <g stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round">
          <line x1="24" y1="6" x2="24" y2="10" />
          <line x1="24" y1="38" x2="24" y2="42" />
          <line x1="6" y1="24" x2="10" y2="24" />
          <line x1="38" y1="24" x2="42" y2="24" />
          <line x1="11.3" y1="11.3" x2="14.1" y2="14.1" />
          <line x1="33.9" y1="33.9" x2="36.7" y2="36.7" />
          <line x1="36.7" y1="11.3" x2="33.9" y2="14.1" />
          <line x1="14.1" y1="33.9" x2="11.3" y2="36.7" />
        </g>
      </svg>
    );
  }

  if (category === 'partly-cloudy') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        {isDay ? (
          <circle cx="30" cy="17" r="7.5" fill="#F59E0B" />
        ) : (
          <path
            d="M32 21a7.5 7.5 0 0 1-8.5-8.5 7.5 7.5 0 1 0 8.5 8.5Z"
            fill="#FBBF24"
          />
        )}
        <path
          d="M15 36h18.5a7.5 7.5 0 0 0 1.1-14.9A10 10 0 0 0 15.2 23 6.5 6.5 0 0 0 15 36Z"
          fill="#E2E8F0"
          stroke="#94A3B8"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (category === 'cloudy') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <path
          d="M17 31h17a6.5 6.5 0 0 0 .9-12.9A8.5 8.5 0 0 0 18.4 19.5a5.8 5.8 0 0 0-1.4 11.5Z"
          fill="#CBD5E1"
        />
        <path
          d="M13.5 36h20a7 7 0 0 0 1-13.9A9.5 9.5 0 0 0 16 24a6 6 0 0 0-2.5 12Z"
          fill="#94A3B8"
        />
      </svg>
    );
  }

  if (category === 'fog') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <path
          d="M14 26h20a6 6 0 0 0 .8-11.9A8 8 0 0 0 19.2 15a5.5 5.5 0 0 0-5.2 11Z"
          fill="#CBD5E1"
        />
        <g stroke="#64748B" strokeWidth="2.4" strokeLinecap="round">
          <line x1="11" y1="31" x2="37" y2="31" />
          <line x1="14" y1="36" x2="34" y2="36" />
          <line x1="18" y1="41" x2="30" y2="41" />
        </g>
      </svg>
    );
  }

  if (category === 'rain') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <path
          d="M14 29h20a6.5 6.5 0 0 0 1-12.9A9 9 0 0 0 17.5 17.5a6 6 0 0 0-3.5 11.5Z"
          fill="#94A3B8"
        />
        <g stroke="#0284C7" strokeWidth="2.4" strokeLinecap="round">
          <line x1="18" y1="33" x2="15.5" y2="40" />
          <line x1="25" y1="33" x2="22.5" y2="40" />
          <line x1="32" y1="33" x2="29.5" y2="40" />
        </g>
      </svg>
    );
  }

  if (category === 'storm') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <path
          d="M14 28h20a6.5 6.5 0 0 0 1-12.9A9 9 0 0 0 17.5 16.5a6 6 0 0 0-3.5 11.5Z"
          fill="#64748B"
        />
        <path
          d="M25.5 28L20 35.5h5.2L22.5 43l9.5-9h-5.3L29 28h-3.5Z"
          fill="#F59E0B"
        />
      </svg>
    );
  }

  // snow
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M14 28h20a6.5 6.5 0 0 0 1-12.9A9 9 0 0 0 17.5 16.5a6 6 0 0 0-3.5 11.5Z"
        fill="#CBD5E1"
      />
      <g fill="#38BDF8">
        <circle cx="17" cy="35" r="2" />
        <circle cx="24" cy="38" r="2" />
        <circle cx="31" cy="35" r="2" />
      </g>
    </svg>
  );
};
