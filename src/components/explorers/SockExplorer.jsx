// Schéma SVG d'une chaussette avec zones cliquables. La couleur suit le coloris choisi.
const SOCK_PATH =
  'M200 30 L330 30 L330 250 Q330 290 370 300 L590 318 Q652 324 652 372 Q654 424 595 428 L250 432 Q188 432 182 374 Q176 330 200 290 Z';

const ZONES = {
  cuff: { shape: <rect x="170" y="20" width="180" height="232" />, pin: [265, 150] },
  arch: { shape: <rect x="385" y="280" width="105" height="170" />, pin: [437, 362] },
  heel: { shape: <circle cx="205" cy="398" r="78" />, pin: [212, 392] },
  sole: { shape: <rect x="280" y="402" width="300" height="40" />, pin: [335, 418] },
  toe: { shape: <rect x="565" y="290" width="110" height="160" />, pin: [612, 372] },
};

function luminance(hex = '#ffffff') {
  const n = parseInt(hex.replace('#', '').padEnd(6, '0'), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

export default function SockExplorer({ parts, selected, onSelect, color }) {
  const dark = luminance(color) < 0.4;
  const line = dark ? '#8C93A3' : '#2B3140';
  const loops = new Set(['heel', 'sole', 'toe']);
  return (
    <div className="sock-stage">
      <svg viewBox="0 0 700 470" role="group" aria-label="Schéma de la chaussette">
        <defs>
          <clipPath id="sock-clip">
            <path d={SOCK_PATH} />
          </clipPath>
          <pattern id="loops" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="6" cy="6" r="3" fill="none" stroke={line} strokeOpacity="0.35" strokeWidth="1.2" />
          </pattern>
        </defs>

        <path d={SOCK_PATH} fill={color || '#fff'} stroke={line} strokeWidth="3" />
        <g clipPath="url(#sock-clip)">
          {[40, 52, 64].map((y) => (
            <line key={y} x1="195" x2="335" y1={y} y2={y} stroke={line} strokeOpacity="0.35" strokeWidth="2" />
          ))}
          {[220, 245, 270, 295, 320].map((x) => (
            <line key={x} x1={x} x2={x} y1="78" y2="240" stroke={line} strokeOpacity="0.12" strokeWidth="2" />
          ))}
          {parts.map((p) => {
            const z = ZONES[p.id];
            if (!z) return null;
            return (
              <g
                key={p.id}
                className={`sock-zone ${selected === p.id ? 'active' : ''}`}
                onClick={() => onSelect(p.id)}
              >
                {loops.has(p.id) && <g fill="url(#loops)">{z.shape}</g>}
                <g className="sock-zone-fill">{z.shape}</g>
              </g>
            );
          })}
        </g>

        {parts.map((p, i) => {
          const z = ZONES[p.id];
          if (!z) return null;
          return (
            <g
              key={p.id}
              className={`sock-pin ${selected === p.id ? 'active' : ''}`}
              transform={`translate(${z.pin[0]} ${z.pin[1]})`}
              role="button"
              tabIndex={0}
              aria-label={p.label}
              aria-pressed={selected === p.id}
              onClick={() => onSelect(p.id)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(p.id))}
            >
              <circle r="17" />
              <text textAnchor="middle" dy="6">
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
