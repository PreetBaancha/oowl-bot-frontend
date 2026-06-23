import { ImageResponse } from 'next/og';

// Image metadata
export const size = {
  width: 32,
  height: 32,
};
export const contentType = 'image/png';

// Image generation
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg
          viewBox="0 0 100 100"
          style={{
            width: '100%',
            height: '100%',
          }}
        >
          <defs>
            <linearGradient id="logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>

          {/* Squircle Background */}
          <rect x="6" y="6" width="88" height="88" rx="26" fill="url(#logo-gradient)" />

          {/* Face Plate */}
          <path
            d="M22 46 C22 28, 78 28, 78 46 C78 68, 50 78, 50 78 C50 78, 22 68, 22 46 Z"
            fill="white"
            fillOpacity="0.12"
          />

          {/* Left Eye */}
          <circle cx="37" cy="46" r="10" fill="white" />
          <circle cx="37" cy="46" r="5" fill="#1e1b4b" />
          <circle cx="40" cy="43" r="2" fill="white" />

          {/* Right Eye */}
          <circle cx="63" cy="46" r="10" fill="white" />
          <circle cx="63" cy="46" r="5" fill="#1e1b4b" />
          <circle cx="66" cy="43" r="2" fill="white" />

          {/* Eyebrows */}
          <path
            d="M24 33 C31 30, 44 38, 44 38"
            stroke="white"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M76 33 C69 30, 56 38, 56 38"
            stroke="white"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Beak */}
          <path
            d="M50 48 L45 58 L55 58 Z"
            fill="#fbbf24"
          />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
