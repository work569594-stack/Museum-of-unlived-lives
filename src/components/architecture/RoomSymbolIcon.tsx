import type { ExhibitionEnvironmentConfig } from '../../types/museum';

export function RoomSymbolIcon({
  symbol,
  lit = false,
}: {
  symbol: ExhibitionEnvironmentConfig['architecturalSymbol'];
  lit?: boolean;
}) {
  const stroke = lit ? '#B39A70' : '#77736B';

  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth="1.2"
      aria-hidden="true"
      className="shrink-0 transition-colors duration-300"
    >
      {symbol === 'window' && (
        <>
          <rect x="4" y="3" width="16" height="18" />
          <line x1="12" y1="3" x2="12" y2="21" />
          <line x1="4" y1="12" x2="20" y2="12" />
        </>
      )}
      {symbol === 'chairs' && (
        <>
          <path d="M5 18V9m0 5h4v4M19 18V9m0 5h-4v4" />
          <line x1="9" y1="13" x2="15" y2="13" />
        </>
      )}
      {symbol === 'arch' && <path d="M6 20V11a6 6 0 0 1 12 0v9" />}
      {symbol === 'stage' && (
        <>
          <polygon points="12,3 5,20 19,20" />
          <line x1="3" y1="20" x2="21" y2="20" />
        </>
      )}
      {symbol === 'doorway' && (
        <>
          <rect x="6" y="3" width="12" height="18" />
          <circle cx="15" cy="12" r="0.8" fill={stroke} />
        </>
      )}
      {symbol === 'compass' && (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 4v16M4 12h16" />
        </>
      )}
      {symbol === 'clock' && (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 7v5l3 2" />
        </>
      )}
      {symbol === 'receiver' && (
        <>
          <path d="M4 14c3-5 13-5 16 0" />
          <circle cx="6" cy="16" r="2" />
          <circle cx="18" cy="16" r="2" />
        </>
      )}
      {symbol === 'horizon' && (
        <>
          <line x1="3" y1="15" x2="21" y2="15" />
          <path d="M7 15a5 5 0 0 1 10 0" />
        </>
      )}
      {symbol === 'mirror' && (
        <>
          <rect x="7" y="3" width="10" height="18" />
          <line x1="9" y1="9" x2="14" y2="6" />
        </>
      )}
      {symbol === 'key' && (
        <>
          <circle cx="8" cy="12" r="3" />
          <path d="M11 12h9M17 12v3M20 12v2" />
        </>
      )}
    </svg>
  );
}
