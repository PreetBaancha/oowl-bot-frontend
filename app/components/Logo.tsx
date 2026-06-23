import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export default function Logo({ className = 'w-8 h-8', size = 32 }: LogoProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      width={size}
      height={size}
    >
      <defs>
        <linearGradient id="logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--primary-600)" />
          <stop offset="100%" stopColor="var(--secondary-500)" />
        </linearGradient>
        <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="var(--primary-600)" floodOpacity="0.15" />
        </filter>
      </defs>

      {/* Hexagonal / Squircle Backdrop with gradient */}
      <rect
        x="6"
        y="6"
        width="88"
        height="88"
        rx="26"
        fill="url(#logo-gradient)"
        filter="url(#shadow)"
      />

      {/* Stylized Owl Features */}
      {/* Face Plate highlight */}
      <path
        d="M22 46 C22 28, 78 28, 78 46 C78 68, 50 78, 50 78 C50 78, 22 68, 22 46 Z"
        fill="white"
        fillOpacity="0.12"
      />

      {/* Left Eye */}
      <circle cx="37" cy="46" r="10" fill="white" />
      <circle cx="37" cy="46" r="5" fill="#1e1b4b" />
      <circle cx="40" cy="43" r="2" fill="white" /> {/* Reflection */}

      {/* Right Eye */}
      <circle cx="63" cy="46" r="10" fill="white" />
      <circle cx="63" cy="46" r="5" fill="#1e1b4b" />
      <circle cx="66" cy="43" r="2" fill="white" /> {/* Reflection */}

      {/* Sharp Sleek Eyebrows / Feathers */}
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

      {/* Golden Beak */}
      <path
        d="M50 48 L45 58 C45 58, 50 62, 50 62 C50 62, 55 58, 55 58 Z"
        fill="#fbbf24"
      />

      {/* Chest Feathers minimal lines */}
      <path
        d="M44 68 Q50 72 56 68"
        stroke="white"
        strokeWidth="2"
        strokeOpacity="0.4"
        strokeLinecap="round"
      />
    </svg>
  );
}
