export function SayyedLogoMark({ size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 88 88" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="sayyedGold" x1="12" y1="8" x2="76" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF2C2" />
          <stop offset="45%" stopColor="#E4BE67" />
          <stop offset="100%" stopColor="#9E7326" />
        </linearGradient>
        <radialGradient id="sayyedGlow" cx="50%" cy="45%" r="50%">
          <stop offset="0%" stopColor="#E4BE67" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#E4BE67" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="44" cy="44" r="40" fill="url(#sayyedGlow)" />
      {/* Outer Crescent */}
      <path
        d="M52 15C33.5 16.5 20 31.8 21.5 49.5C23 67.2 38.5 79.5 56.5 76.8C64.2 75.6 70.8 71.7 75.5 66C68.2 70.2 59.5 71.6 50.8 69.2C36.6 65.2 28.4 50.5 32.3 36.2C35.2 25.6 43.2 18.2 52 15Z"
        fill="url(#sayyedGold)"
      />
      {/* Mosque Silhouette inside Crescent */}
      <path
        d="M39 62V52H42V48C42 43.5 46.5 39.5 50 37.5C53.5 39.5 58 43.5 58 48V52H61V62H39Z"
        fill="url(#sayyedGold)"
      />
      <rect x="49.3" y="32" width="1.4" height="5.5" fill="url(#sayyedGold)" />
      {/* Minarets */}
      <path d="M35.5 62V43L37 39L38.5 43V62H35.5Z" fill="url(#sayyedGold)" />
      <path d="M61.5 62V43L63 39L64.5 43V62H61.5Z" fill="url(#sayyedGold)" />
      <path d="M44.5 62V54C44.5 51.2 47 49 50 49C53 49 55.5 51.2 55.5 54V62H44.5Z" fill="#051c15" />
      {/* Star */}
      <path
        d="M50 20L51.5 23.8L55.5 24.3L52.5 27L53.3 31L50 29L46.7 31L47.5 27L44.5 24.3L48.5 23.8L50 20Z"
        fill="#FFF3CA"
      />
    </svg>
  );
}

export function CornerFiligree({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 140 140" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="filigreeGold" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F4DC95" />
          <stop offset="100%" stopColor="#9C7327" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <path d="M4 4H116C96 24 72 24 54 42C36 60 36 88 4 116V4Z" stroke="url(#filigreeGold)" strokeWidth="1" />
      <path d="M12 12H88C68 30 50 32 38 44C26 56 26 74 12 88V12Z" stroke="url(#filigreeGold)" strokeWidth="0.9" />
      <circle cx="28" cy="28" r="10" stroke="url(#filigreeGold)" strokeWidth="0.9" />
      <path d="M28 14L31.5 24.5L42 28L31.5 31.5L28 42L24.5 31.5L14 28L24.5 24.5L28 14Z" stroke="url(#filigreeGold)" strokeWidth="0.8" />
      <path d="M62 12C58 22 48 26 40 24M12 62C22 58 26 48 24 40" stroke="url(#filigreeGold)" strokeWidth="0.8" />
    </svg>
  );
}

export function DomeHeaderEmblem() {
  return (
    <svg width="64" height="30" viewBox="0 0 64 30" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="domeGold" x1="16" y1="2" x2="48" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0BD" />
          <stop offset="100%" stopColor="#B88B35" />
        </linearGradient>
      </defs>
      <line x1="32" y1="1" x2="32" y2="8" stroke="url(#domeGold)" strokeWidth="1.6" />
      <circle cx="32" cy="3" r="1.8" fill="#FFF0BD" />
      <path d="M16 26C16 17 22 10 32 7C42 10 48 17 48 26H16Z" fill="url(#domeGold)" stroke="#051c15" strokeWidth="1.2" />
      <path d="M6 26H58" stroke="url(#domeGold)" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function SidebarMosqueSilhouette() {
  return (
    <svg className="sidebar-mosque-art" viewBox="0 0 220 74" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="mosqueLine" x1="10" y1="10" x2="210" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B48A37" stopOpacity="0.2" />
          <stop offset="50%" stopColor="#EED184" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#B48A37" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <path d="M12 66H208" stroke="url(#mosqueLine)" strokeWidth="1" />
      <path d="M40 66V36L44 26L48 36V66" stroke="url(#mosqueLine)" strokeWidth="1.1" />
      <path d="M172 66V36L176 26L180 36V66" stroke="url(#mosqueLine)" strokeWidth="1.1" />
      <path d="M64 66V48C64 40 72 34 80 34C88 34 96 40 96 48V66" stroke="url(#mosqueLine)" strokeWidth="1.1" />
      <path d="M124 66V48C124 40 132 34 140 34C148 34 156 40 156 48V66" stroke="url(#mosqueLine)" strokeWidth="1.1" />
      <path d="M88 66V44C88 30 98 20 110 15C122 20 132 30 132 44V66" stroke="url(#mosqueLine)" strokeWidth="1.4" fill="rgba(223,184,96,0.06)" />
      <line x1="110" y1="6" x2="110" y2="15" stroke="#F4DC95" strokeWidth="1.3" />
      <circle cx="110" cy="7" r="2" fill="#F4DC95" />
      <path d="M98 66V54C98 47.4 103.4 42 110 42C116.6 42 122 47.4 122 54V66" stroke="url(#mosqueLine)" strokeWidth="1.1" />
    </svg>
  );
}

export function QiblaCompassSVG({ angle = 282, size = 148 }) {
  const ticks = Array.from({ length: 36 }, (_, i) => i * 10);
  return (
    <svg width={size} height={size} viewBox="0 0 180 180" fill="none" aria-label={`Qibla compass pointing ${Math.round(angle)} degrees`}>
      <defs>
        <radialGradient id="compassBg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#144533" />
          <stop offset="70%" stopColor="#08241b" />
          <stop offset="100%" stopColor="#041610" />
        </radialGradient>
        <linearGradient id="ringGold" x1="15" y1="15" x2="165" y2="165" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF0BD" />
          <stop offset="50%" stopColor="#DFB860" />
          <stop offset="100%" stopColor="#8E6720" />
        </linearGradient>
      </defs>

      <circle cx="90" cy="90" r="82" fill="url(#compassBg)" stroke="url(#ringGold)" strokeWidth="2.5" />
      <circle cx="90" cy="90" r="72" stroke="rgba(223,184,96,0.38)" strokeWidth="1" />
      <circle cx="90" cy="90" r="54" stroke="rgba(223,184,96,0.22)" strokeWidth="1" strokeDasharray="3 3" />

      {ticks.map(deg => {
        const isMajor = deg % 90 === 0;
        const r1 = isMajor ? 66 : 69;
        const r2 = 74;
        const rad = ((deg - 90) * Math.PI) / 180;
        return (
          <line
            key={deg}
            x1={90 + r1 * Math.cos(rad)}
            y1={90 + r1 * Math.sin(rad)}
            x2={90 + r2 * Math.cos(rad)}
            y2={90 + r2 * Math.sin(rad)}
            stroke={isMajor ? "#F4DC95" : "rgba(223,184,96,0.45)"}
            strokeWidth={isMajor ? 2 : 1}
          />
        );
      })}

      {/* Cardinal labels */}
      <text x="90" y="29" textAnchor="middle" fill="#F9E5A5" fontSize="11" fontWeight="700">N</text>
      <text x="153" y="94" textAnchor="middle" fill="#D4C79B" fontSize="10" fontWeight="600">E</text>
      <text x="90" y="159" textAnchor="middle" fill="#D4C79B" fontSize="10" fontWeight="600">S</text>
      <text x="27" y="94" textAnchor="middle" fill="#D4C79B" fontSize="10" fontWeight="600">W</text>

      {/* Rotatable Qibla Pointer */}
      <g transform={`rotate(${angle} 90 90)`}>
        <polygon points="90,14 96,34 90,30 84,34" fill="#F4DC95" />
        <line x1="90" y1="30" x2="90" y2="56" stroke="#E8C774" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="90" cy="14" r="3.5" fill="#FFF4C8" />
      </g>

      {/* Center Kaaba Illustration */}
      <g transform="translate(65, 65)">
        <rect x="6" y="10" width="38" height="36" rx="3" fill="#171717" stroke="#DFB860" strokeWidth="1.8" />
        <rect x="6" y="17" width="38" height="5" fill="url(#ringGold)" />
        <rect x="26" y="25" width="7" height="14" rx="1" fill="#E4BE67" />
        <path d="M9 14H41" stroke="rgba(255,242,194,0.65)" strokeWidth="1" strokeDasharray="2 2" />
      </g>
    </svg>
  );
}

export function RubElHizbIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="5" width="14" height="14" stroke="currentColor" strokeWidth="1.6" />
      <rect x="5" y="5" width="14" height="14" transform="rotate(45 12 12)" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="2.2" fill="currentColor" />
    </svg>
  );
}

export function TasbeehIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="4.5" r="1.6" fill="currentColor" />
      <circle cx="16.8" cy="6.6" r="1.5" fill="currentColor" />
      <circle cx="18.6" cy="11.5" r="1.5" fill="currentColor" />
      <circle cx="16.4" cy="16.3" r="1.5" fill="currentColor" />
      <circle cx="12" cy="18.3" r="1.6" fill="currentColor" />
      <circle cx="7.6" cy="16.3" r="1.5" fill="currentColor" />
      <circle cx="5.4" cy="11.5" r="1.5" fill="currentColor" />
      <circle cx="7.2" cy="6.6" r="1.5" fill="currentColor" />
      <path d="M12 19.9L10.5 23H13.5L12 19.9Z" fill="currentColor" />
    </svg>
  );
}

export function OfficialGoogleIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
      <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
    </svg>
  );
}
