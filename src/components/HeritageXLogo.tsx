import React from 'react';

interface HeritageXLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
}

export const HeritageXLogo: React.FC<HeritageXLogoProps> = ({
  className = '',
  size = 'md',
  showText = true,
}) => {
  // Sizing mappings
  const heightClasses = {
    sm: 'h-8',
    md: 'h-10',
    lg: 'h-14',
    xl: 'h-20',
  };

  return (
    <svg 
      viewBox="0 0 600 320" 
      className={`${heightClasses[size]} w-auto object-contain ${className}`}
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="HeritageX Emblem Logo"
    >
      <defs>
        {/* Top Medallion definition */}
        <g id="medallion-ornament">
          {/* Pointed ogee arch silhouette */}
          <path 
            d="M 234 130 C 240 104, 255 80, 285 66 C 295 58, 298 48, 300 42 C 302 48, 305 58, 315 66 C 345 80, 360 104, 366 130" 
            fill="none" 
            stroke="#2e3842" 
            strokeWidth="3.5" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />

          {/* Golden inner scalloped frame */}
          <path 
            d="M 244 130 C 248 112, 260 92, 284 79 C 293 74, 298 64, 300 60 C 302 64, 307 74, 316 79 C 340 92, 352 112, 356 130" 
            fill="none" 
            stroke="#f6c761" 
            strokeWidth="2.5" 
            strokeLinecap="round" 
          />

          {/* Left Foliage Scrolls */}
          <path 
            d="M 234 130 C 222 126, 212 114, 218 102 C 225 90, 242 95, 239 108 C 237 117, 226 120, 222 114" 
            fill="#5ea36c" 
            stroke="#2e3842" 
            strokeWidth="1.2" 
          />
          <path d="M 210 115 C 200 111, 198 98, 210 94 C 221 90, 229 101, 221 110" fill="#5ea36c" />
          <path d="M 246 98 C 255 92, 269 100, 263 112 C 257 122, 243 115, 246 104" fill="#5ea36c" />

          {/* Right Foliage Scrolls (Symmetrical) */}
          <path 
            d="M 366 130 C 378 126, 388 114, 382 102 C 375 90, 358 95, 361 108 C 363 117, 374 120, 378 114" 
            fill="#5ea36c" 
            stroke="#2e3842" 
            strokeWidth="1.2" 
          />
          <path d="M 390 115 C 400 111, 402 98, 390 94 C 379 90, 371 101, 379 110" fill="#5ea36c" />
          <path d="M 354 98 C 345 92, 331 100, 337 112 C 343 122, 357 115, 354 104" fill="#5ea36c" />

          {/* Floral Buds inside scrolls */}
          <circle cx="228" cy="102" r="3.5" fill="#f6c761" />
          <circle cx="372" cy="102" r="3.5" fill="#f6c761" />
          <circle cx="214" cy="122" r="3" fill="#f38b5d" />
          <circle cx="386" cy="122" r="3" fill="#f38b5d" />
          <circle cx="253" cy="106" r="3" fill="#f38b5d" />
          <circle cx="347" cy="106" r="3" fill="#f38b5d" />

          {/* Center Palmette Lotus Petals */}
          {/* Main coral orange petals */}
          <path 
            d="M 300 70 C 290 79, 275 96, 282 121 C 288 126, 297 113, 300 102 C 303 113, 312 126, 318 121 C 325 96, 310 79, 300 70 Z" 
            fill="#f38b5d" 
          />
          <path 
            d="M 284 81 C 274 89, 262 103, 271 125 C 277 127, 283 119, 284 111 Z" 
            fill="#f38b5d" 
          />
          <path 
            d="M 316 81 C 326 89, 338 103, 329 125 C 323 127, 317 119, 316 111 Z" 
            fill="#f38b5d" 
          />
          <path 
            d="M 300 60 C 294 68, 290 78, 300 88 C 310 78, 306 68, 300 60 Z" 
            fill="#f38b5d" 
          />

          {/* Center Navy Blue Lotus Bud */}
          <path 
            d="M 300 82 C 294 94, 293 111, 300 128 C 307 111, 306 94, 300 82 Z" 
            fill="#263442" 
          />

          {/* Small inner green leaves */}
          <path d="M 292 108 C 284 112, 281 122, 287 130 C 292 128, 295 119, 292 108 Z" fill="#5ea36c" />
          <path d="M 308 108 C 316 112, 319 122, 313 130 C 308 128, 305 119, 308 108 Z" fill="#5ea36c" />

          {/* Slate Finials */}
          <circle cx="234" cy="130" r="4.5" fill="#2e3842" />
          <circle cx="366" cy="130" r="4.5" fill="#2e3842" />
          <circle cx="216" cy="130" r="5" fill="#2e3842" />
          <circle cx="384" cy="130" r="5" fill="#2e3842" />
        </g>
      </defs>

      {/* TOP HORIZONTAL BAR */}
      <line x1="150" y1="130" x2="450" y2="130" stroke="#66a473" strokeWidth="4" strokeLinecap="round" />

      {/* TOP MEDALLION */}
      <use href="#medallion-ornament" />

      {/* CENTER WORDMARK: HERITAGEX */}
      {showText && (
        <text 
          x="300" 
          y="180" 
          fontFamily="'Playfair Display', 'Cinzel', 'Baskerville', 'Georgia', serif" 
          fontSize="54" 
          fontWeight="700" 
          letterSpacing="0.16em" 
          fill="#7d2824" 
          textAnchor="middle"
        >
          HERITAGEX
        </text>
      )}

      {/* BOTTOM HORIZONTAL BAR */}
      <line x1="150" y1="205" x2="450" y2="205" stroke="#66a473" strokeWidth="4" strokeLinecap="round" />

      {/* BOTTOM MEDALLION (Symmetrically inverted across y=167.5) */}
      <use href="#medallion-ornament" transform="translate(0, 335) scale(1, -1)" />
    </svg>
  );
};
