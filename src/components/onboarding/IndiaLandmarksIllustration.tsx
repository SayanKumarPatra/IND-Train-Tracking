import React from 'react';

/**
 * Light-peach architectural skyline featuring India Gate, Red Fort (with Indian flag),
 * Taj Mahal, and an Indian Railway / Vande Bharat-style express train.
 * Matches the subtle bottom visual identity of the Welcome / Login Screen.
 */
export const WelcomeIndiaSkyline: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 480 96"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`pointer-events-none select-none w-full ${className}`}
    preserveAspectRatio="xMidYMax slice"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="indPeachGrad" x1="0" y1="0" x2="0" y2="96" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFB074" stopOpacity="0.68" />
        <stop offset="100%" stopColor="#FFDCC0" stopOpacity="0.18" />
      </linearGradient>
      <linearGradient id="indPeachSoft" x1="0" y1="0" x2="0" y2="96" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FF9E57" stopOpacity="0.48" />
        <stop offset="100%" stopColor="#FFE8D4" stopOpacity="0.1" />
      </linearGradient>
    </defs>

    {/* Soft background horizon domes & trees */}
    <path
      d="M0 90V78C8 74 16 74 22 79V90H0ZM40 90V80H54V90H40ZM192 90V79C198 73 206 73 212 79V90H192ZM346 90V80H358V90H346ZM454 90V76L463 68L472 76V90H454Z"
      fill="url(#indPeachSoft)"
    />

    {/* ── 1. India Gate (Left) ── */}
    <g fill="url(#indPeachGrad)">
      <rect x="28" y="29" width="54" height="6" rx="1" />
      <rect x="33" y="24" width="44" height="5" rx="1" />
      <rect x="40" y="20" width="30" height="4" rx="1" />
      <path d="M29 35H81V90H66V62C66 54.5 61 50 55 50C49 50 44 54.5 44 62V90H29V35Z" />
      <rect x="24" y="84" width="62" height="6" />
      <rect x="33" y="40" width="7" height="10" rx="1" fill="#FFFFFF" fillOpacity="0.45" />
      <rect x="70" y="40" width="7" height="10" rx="1" fill="#FFFFFF" fillOpacity="0.45" />
    </g>

    {/* ── 2. Red Fort (Center-Left) with Indian Flag ── */}
    <g fill="url(#indPeachGrad)">
      {/* Flagpole + Indian Flag silhouette */}
      <rect x="148" y="13" width="1.8" height="22" fill="#E88945" fillOpacity="0.72" />
      <path d="M149.8 14L162 15.8L161 21L149.8 20V14Z" fill="#FF8C3B" fillOpacity="0.65" />
      <rect x="149.8" y="16" width="11.6" height="2" fill="#FFFFFF" fillOpacity="0.75" />
      <circle cx="155.6" cy="17" r="0.8" fill="#E88945" fillOpacity="0.85" />
      <rect x="149.8" y="18" width="11.5" height="2" fill="#FFAA6B" fillOpacity="0.6" />

      {/* Left & right chhatri domes */}
      <path d="M107 40C107 34.5 111.5 31 115 31C118.5 31 123 34.5 123 40H107Z" />
      <rect x="114.2" y="27" width="1.6" height="5" />
      <rect x="108" y="40" width="14" height="11" />
      <rect x="112" y="42" width="6" height="8" fill="#FFFFFF" fillOpacity="0.42" />

      <path d="M175 40C175 34.5 179.5 31 183 31C186.5 31 191 34.5 191 40H175Z" />
      <rect x="182.2" y="27" width="1.6" height="5" />
      <rect x="176" y="40" width="14" height="11" />
      <rect x="180" y="42" width="6" height="8" fill="#FFFFFF" fillOpacity="0.42" />

      {/* Main Lahori Gate ramparts */}
      <path d="M101 51H197V90H101V51Z" />
      {/* Battlement merlons */}
      <path d="M102 47H108V51H102ZM112 47H118V51H112ZM124 47H130V51H124ZM134 47H140V51H134ZM144 47H154V51H144ZM158 47H164V51H158ZM168 47H174V51H168ZM178 47H184V51H178ZM188 47H194V51H188Z" />
      {/* Central octagonal dome & arch */}
      <path d="M137 47C137 38 143 33 149 33C155 33 161 38 161 47H137Z" />
      <path d="M141 90V72C141 66 145 62 149 62C153 62 157 66 157 72V90H141Z" fill="#FFFFFF" fillOpacity="0.5" />
      {/* Side arches */}
      <path d="M111 90V74C111 70 113.5 67.5 116 67.5C118.5 67.5 121 70 121 74V90H111Z" fill="#FFFFFF" fillOpacity="0.42" />
      <path d="M125 90V76C125 72.5 127 70 129.5 70C132 70 134 72.5 134 76V90H125Z" fill="#FFFFFF" fillOpacity="0.42" />
      <path d="M164 90V76C164 72.5 166 70 168.5 70C171 70 173 72.5 173 76V90H164Z" fill="#FFFFFF" fillOpacity="0.42" />
      <path d="M177 90V74C177 70 179.5 67.5 182 67.5C184.5 67.5 187 70 187 74V90H177Z" fill="#FFFFFF" fillOpacity="0.42" />
    </g>

    {/* ── 3. Taj Mahal (Center-Right) ── */}
    <g fill="url(#indPeachGrad)">
      {/* Outer Minarets */}
      <rect x="218" y="34" width="4.5" height="56" />
      <rect x="216.5" y="32" width="7.5" height="3" rx="0.5" />
      <path d="M217.5 32C217.5 29 219 27.5 220.2 27.5C221.4 27.5 223 29 223 32H217.5Z" />

      <rect x="331" y="34" width="4.5" height="56" />
      <rect x="329.5" y="32" width="7.5" height="3" rx="0.5" />
      <path d="M330.5 32C330.5 29 332 27.5 333.2 27.5C334.4 27.5 336 29 336 32H330.5Z" />

      {/* Inner Minarets */}
      <rect x="234" y="50" width="3.5" height="40" />
      <rect x="316" y="50" width="3.5" height="40" />

      {/* Main Onion Dome */}
      <rect x="276.2" y="13" width="1.6" height="9" />
      <path d="M256 46C256 31 267 24 277 20C287 24 298 31 298 46H256Z" />
      <rect x="255" y="46" width="44" height="5" />

      {/* Side Domes */}
      <path d="M244 51C244 43 249 40 253 40C257 40 262 43 262 51H244Z" />
      <path d="M292 51C292 43 297 40 301 40C305 40 310 43 310 51H292Z" />

      {/* Main Tomb Body */}
      <rect x="242" y="51" width="70" height="39" />
      {/* Central Iwan Arch */}
      <path d="M266 90V68C266 60 271.5 55 277 55C282.5 55 288 60 288 68V90H266Z" fill="#FFFFFF" fillOpacity="0.58" />
      {/* Side Arches */}
      <path d="M247 71V63C247 60 249.5 58 252 58C254.5 58 257 60 257 63V71H247Z" fill="#FFFFFF" fillOpacity="0.48" />
      <path d="M247 90V78C247 75 249.5 73 252 73C254.5 73 257 75 257 78V90H247Z" fill="#FFFFFF" fillOpacity="0.48" />
      <path d="M297 71V63C297 60 299.5 58 302 58C304.5 58 307 60 307 63V71H297Z" fill="#FFFFFF" fillOpacity="0.48" />
      <path d="M297 90V78C297 75 299.5 73 302 73C304.5 73 307 75 307 78V90H297Z" fill="#FFFFFF" fillOpacity="0.48" />
    </g>

    {/* ── 4. Indian Railway / Vande Bharat Express Train (Right) ── */}
    <g>
      {/* Sweeping railway track rails */}
      <path
        d="M342 92Q412 88 480 86"
        stroke="#FF9B52"
        strokeOpacity="0.45"
        strokeWidth="2"
      />
      <path
        d="M344 95Q416 92 480 91"
        stroke="#FFB37B"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      {/* Streamlined coach body */}
      <path
        d="M348 87L412 52C420 47.5 431 46 439 48.5L453 56C458 59 462 66 462 73V83C462 85.5 459.5 87 456 87H348Z"
        fill="url(#indPeachGrad)"
      />
      {/* Nose aerodynamic windshield */}
      <path
        d="M424 56H446L454 66H427L424 56Z"
        fill="#FFFFFF"
        fillOpacity="0.72"
      />
      {/* Headlights */}
      <circle cx="436" cy="76" r="2.6" fill="#FFFFFF" fillOpacity="0.85" />
      <circle cx="452" cy="75" r="2.6" fill="#FFFFFF" fillOpacity="0.85" />
      {/* Coach side window strip */}
      <path
        d="M360 80L416 54L419 61L363 85L360 80Z"
        fill="#FFFFFF"
        fillOpacity="0.6"
      />
      {/* Side orange speed stripe */}
      <path
        d="M352 84L421 53"
        stroke="#F07818"
        strokeOpacity="0.36"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Lower rail shadow */}
      <rect x="348" y="87" width="116" height="3" rx="1.5" fill="#F07818" fillOpacity="0.22" />
    </g>

    {/* Subtle ground base wash */}
    <rect x="0" y="89" width="480" height="7" fill="url(#indPeachSoft)" />
  </svg>
);

/**
 * Light-peach architectural skyline for the Splash Screen featuring
 * Taj Mahal, India Gate, and Howrah Bridge on gentle horizon curves.
 */
export const SplashIndiaSkyline: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 480 100"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`pointer-events-none select-none w-full ${className}`}
    preserveAspectRatio="xMidYMax slice"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="splashPeachGrad" x1="0" y1="0" x2="0" y2="96" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#FFB074" stopOpacity="0.72" />
        <stop offset="100%" stopColor="#FFE1C8" stopOpacity="0.14" />
      </linearGradient>
    </defs>

    {/* ── 1. Taj Mahal (Left) ── */}
    <g fill="url(#splashPeachGrad)">
      <rect x="36" y="34" width="5" height="58" />
      <rect x="34" y="31" width="9" height="3.5" rx="0.5" />
      <rect x="166" y="34" width="5" height="58" />
      <rect x="164" y="31" width="9" height="3.5" rx="0.5" />
      <rect x="58" y="50" width="4" height="42" />
      <rect x="146" y="50" width="4" height="42" />

      <rect x="103" y="10" width="2" height="10" />
      <path d="M80 46C80 30 92 22 104 18C116 22 128 30 128 46H80Z" />
      <rect x="78" y="46" width="52" height="5" />
      <path d="M66 51C66 42 72 39 76 39C80 39 86 42 86 51H66Z" />
      <path d="M122 51C122 42 128 39 132 39C136 39 142 42 142 51H122Z" />
      <rect x="64" y="51" width="80" height="41" />
      <path d="M92 92V68C92 59 98 54 104 54C110 54 116 59 116 68V92H92Z" fill="#FFFFFF" fillOpacity="0.62" />
      <path d="M70 71V63C70 60 72.5 58 75 58C77.5 58 80 60 80 63V71H70Z" fill="#FFFFFF" fillOpacity="0.5" />
      <path d="M70 92V78C70 75 72.5 73 75 73C77.5 73 80 75 80 78V92H70Z" fill="#FFFFFF" fillOpacity="0.5" />
      <path d="M128 71V63C128 60 130.5 58 133 58C135.5 58 138 60 138 63V71H128Z" fill="#FFFFFF" fillOpacity="0.5" />
      <path d="M128 92V78C128 75 130.5 73 133 73C135.5 73 138 75 138 78V92H128Z" fill="#FFFFFF" fillOpacity="0.5" />
    </g>

    {/* ── 2. India Gate (Center) ── */}
    <g fill="url(#splashPeachGrad)">
      <rect x="205" y="34" width="60" height="6" rx="1" />
      <rect x="210" y="29" width="50" height="5" rx="1" />
      <rect x="218" y="24" width="34" height="5" rx="1" />
      <path d="M206 40H264V92H248V64C248 56 242.5 51 235 51C227.5 51 222 56 222 64V92H206V40Z" />
      <rect x="200" y="86" width="70" height="6" />
    </g>

    {/* ── 3. Howrah Bridge (Right) ── */}
    <g stroke="#FFB074" strokeOpacity="0.65" strokeLinecap="round" strokeLinejoin="round">
      {/* Main road deck */}
      <line x1="274" y1="80" x2="462" y2="80" strokeWidth="3.5" />
      {/* Towers */}
      <line x1="312" y1="36" x2="312" y2="92" strokeWidth="4.5" />
      <line x1="422" y1="36" x2="422" y2="92" strokeWidth="4.5" />
      {/* Cantilever arch trusses */}
      <path d="M276 80Q296 54 312 36Q340 60 367 60Q394 60 422 36Q438 54 458 80" strokeWidth="2.8" fill="none" />
      {/* Diagonal lattice braces */}
      <path d="M286 80L294 64L300 80L308 46L312 80" strokeWidth="1.3" fill="none" />
      <path d="M312 80L325 50L335 80L348 58L358 80L367 60L376 80L386 58L399 80L409 50L422 80" strokeWidth="1.3" fill="none" />
      <path d="M422 80L426 46L434 80L440 64L448 80" strokeWidth="1.3" fill="none" />
    </g>

    {/* Sweeping horizon ribbons */}
    <path d="M0 94Q130 82 248 92T480 90V100H0V94Z" fill="#FFD3B0" fillOpacity="0.32" />
    <path d="M0 96Q180 88 320 95T480 92V100H0V96Z" fill="#FFE7D3" fillOpacity="0.45" />
  </svg>
);
