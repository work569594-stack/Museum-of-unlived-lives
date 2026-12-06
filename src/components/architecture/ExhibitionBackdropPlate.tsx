import { useState } from 'react';
import type { Exhibition } from '../../types/museum';

interface ExhibitionBackdropPlateProps {
  exhibition: Exhibition;
  compact?: boolean;
}

export function ExhibitionBackdropPlate({ exhibition, compact = false }: ExhibitionBackdropPlateProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const tint = exhibition.environmentConfig.lightTintHex || exhibition.environmentConfig.accentHex || '#B39A70';

  if (exhibition.coverImage && !imgFailed) {
    return (
      <div
        className={`relative w-full overflow-hidden bg-[#141414] ${
          compact ? 'h-48' : 'h-[44vh] min-h-[300px] max-h-[540px]'
        }`}
      >
        <img
          src={exhibition.coverImage}
          alt={`${exhibition.title} — ${exhibition.subtitle}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover opacity-80 transition-transform duration-1000"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 50% 30%, ${tint}22 0%, transparent 65%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#090909] via-[#090909]/40 to-transparent"
        />
      </div>
    );
  }

  const tone = exhibition.environmentConfig.ambientTone;
  const accent = exhibition.environmentConfig.accentHex || '#B39A70';

  return (
    <div
      className={`relative w-full overflow-hidden bg-[#0E0D0C] border-b border-[#282724] flex items-center justify-center ${
        compact ? 'h-48' : 'h-[44vh] min-h-[300px] max-h-[540px]'
      }`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-45"
        style={{
          background: `radial-gradient(circle at 50% 35%, ${tint}2E 0%, #090909 70%)`,
        }}
      />

      <svg
        viewBox="0 0 800 420"
        className="relative z-10 w-full h-full max-w-3xl opacity-85"
        aria-hidden="true"
      >
        {tone === 'spotlight' && (
          <g>
            <polygon points="400,20 210,410 590,410" fill={accent} fillOpacity="0.1" />
            <ellipse cx="400" cy="360" rx="135" ry="22" fill={accent} fillOpacity="0.16" />
            <rect x="355" y="190" width="90" height="125" fill="none" stroke={accent} strokeWidth="1.2" strokeOpacity="0.65" />
            <line x1="355" y1="315" x2="345" y2="365" stroke="#77736B" strokeWidth="1" />
            <line x1="445" y1="315" x2="455" y2="365" stroke="#77736B" strokeWidth="1" />
          </g>
        )}

        {tone === 'workshop' && (
          <g stroke={accent} strokeOpacity="0.55" fill="none">
            <line x1="180" y1="310" x2="620" y2="310" strokeWidth="1.4" />
            <circle cx="400" cy="210" r="68" strokeDasharray="4 6" />
            <circle cx="400" cy="210" r="44" />
            <line x1="332" y1="210" x2="468" y2="210" strokeOpacity="0.3" />
            <line x1="400" y1="142" x2="400" y2="278" strokeOpacity="0.3" />
          </g>
        )}

        {tone === 'hearth' && (
          <g stroke={accent} strokeOpacity="0.55" fill="none">
            <rect x="275" y="95" width="250" height="240" strokeWidth="1.2" />
            <line x1="400" y1="95" x2="400" y2="335" strokeOpacity="0.35" />
            <line x1="275" y1="215" x2="525" y2="215" strokeOpacity="0.35" />
            <polygon points="275,335 525,335 610,415 190,415" fill={accent} fillOpacity="0.06" stroke="none" />
          </g>
        )}

        {tone === 'wire' && (
          <g stroke={accent} strokeOpacity="0.55" fill="none">
            <path d="M 120 260 Q 400 180 680 260" strokeWidth="1" />
            <circle cx="400" cy="220" r="54" strokeWidth="1.2" />
            <circle cx="400" cy="220" r="24" strokeOpacity="0.4" />
            <line x1="400" y1="220" x2="438" y2="195" strokeWidth="1.4" />
          </g>
        )}

        {tone === 'mirror' && (
          <g>
            <rect x="315" y="45" width="170" height="320" fill="#0B0B0B" stroke="#E7E0D4" strokeOpacity="0.55" strokeWidth="1.5" />
            <rect x="325" y="55" width="150" height="300" fill="none" stroke="#B39A70" strokeOpacity="0.25" strokeWidth="1" />
            <line x1="340" y1="110" x2="410" y2="85" stroke="#E7E0D4" strokeOpacity="0.18" strokeWidth="1" />
            <line x1="345" y1="130" x2="430" y2="98" stroke="#E7E0D4" strokeOpacity="0.12" strokeWidth="1" />
          </g>
        )}

        {tone === 'hallway' && (
          <g>
            <rect x="310" y="50" width="180" height="310" fill="#0A0908" stroke={accent} strokeOpacity="0.45" strokeWidth="1" />
            <rect x="385" y="50" width="30" height="310" fill={accent} fillOpacity="0.14" />
            <line x1="400" y1="50" x2="400" y2="360" stroke={accent} strokeOpacity="0.85" strokeWidth="1.5" />
            <polygon points="385,360 415,360 465,418 335,418" fill={accent} fillOpacity="0.09" />
          </g>
        )}

        {!['spotlight', 'workshop', 'hearth', 'wire', 'mirror', 'hallway'].includes(tone) && (
          <g stroke={accent} strokeOpacity="0.5" fill="none">
            <rect x="310" y="65" width="180" height="290" />
            <line x1="400" y1="65" x2="400" y2="355" strokeOpacity="0.3" />
          </g>
        )}
      </svg>

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#090909] via-transparent to-transparent"
      />
    </div>
  );
}
