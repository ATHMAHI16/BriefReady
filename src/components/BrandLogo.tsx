import React from 'react';

interface BrandLogoProps {
  showWordmark?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ showWordmark = true }) => {
  return (
    <div className="group inline-flex items-center gap-2.5 select-none">
      {/* Kinetic Prism-Bolt Emblem */}
      <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/40 bg-gradient-to-br from-[#1b1b22] via-[#111114] to-[#261812] shadow-sm shadow-primary/15 transition-all duration-300 ease-out group-hover:scale-110 group-hover:rotate-6 group-hover:border-primary group-hover:shadow-md group-hover:shadow-primary/30">
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6 transition-transform duration-300 group-hover:-rotate-6"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="crazy-orange-mint" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ff7e38" />
              <stop offset="55%" stopColor="#fb923c" />
              <stop offset="100%" stopColor="#34d399" />
            </linearGradient>
          </defs>

          {/* Outer faceted hexagon frame */}
          <polygon
            points="18,3 31,10.5 31,25.5 18,33 5,25.5 5,10.5"
            fill="#18181d"
            stroke="url(#crazy-orange-mint)"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Inner kinetic lightning-check mark */}
          <path
            d="M19.5 8.5L11.5 19.5H17.5L15.5 27.5L25 16H18.8L19.5 8.5Z"
            fill="url(#crazy-orange-mint)"
          />

          {/* Orbiting energy sparks */}
          <circle cx="29" cy="8" r="2" fill="#34d399" />
          <circle cx="7" cy="28" r="1.8" fill="#ff7e38" />
        </svg>
      </div>

      {showWordmark && (
        <div className="flex items-baseline gap-1">
          <span className="font-serif text-[16px] font-bold tracking-tight text-text">
            Brief
            <span className="bg-gradient-to-r from-[#ff7e38] via-[#fb923c] to-[#34d399] bg-clip-text text-transparent">
              Ready
            </span>
          </span>
          <span className="inline-block size-1.5 rounded-full bg-primary transition-transform duration-300 group-hover:scale-150" />
        </div>
      )}
    </div>
  );
};
