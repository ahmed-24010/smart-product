import { cap, fmtNumber } from '../../core/format.js';
import ParsedContent from '../ParsedContent.jsx';

const SHADES = ['var(--accent)', 'var(--accent-2)', '#8A93A8', '#C6CBD6', '#E3E6EC'];

/** Composition textile en barre empilée + caractéristiques matière. */
export default function CompositionBlock({ section }) {
  const { composition, chips, feature } = section;
  return (
    <div className="composition">
      {composition && (
        <div className="compo-chart">
          <p className="mini-table-title">Composition{composition.part ? ` · ${composition.part}` : ''}</p>
          <div className="compo-bar" role="img" aria-label={composition.materials.map((m) => `${m.name} ${m.pct} %`).join(', ')}>
            {composition.materials.map((m, i) => (
              <span key={m.name} style={{ width: `${m.pct}%`, background: SHADES[i % SHADES.length], '--i': i }} title={`${m.name} ${m.pct} %`} />
            ))}
          </div>
          <ul className="compo-legend">
            {composition.materials.map((m, i) => (
              <li key={m.name}>
                <span className="dot" style={{ background: SHADES[i % SHADES.length] }} aria-hidden="true" />
                <strong>{fmtNumber(m.pct)} %</strong> {m.name}
              </li>
            ))}
          </ul>
          {chips.length > 0 && (
            <ul className="chips">
              {chips.map((c) => (
                <li key={c}>{cap(c)}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      {feature && (
        <div className="compo-feature">
          <p className="eyebrow">{feature.title}</p>
          <ParsedContent parsed={feature.parsed} />
        </div>
      )}
    </div>
  );
}
