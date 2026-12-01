import { SIZE_ORDER } from '../core/textParser.js';
import { humanize } from '../core/format.js';

/** Affiche une "functionality" parsée : caractéristiques, composants, tailles, argumentaire. */
export default function ParsedContent({ parsed, compact = false }) {
  if (!parsed) return null;
  const { specs = [], items = [], bullets = [], bulletsTitle, sizeTables = [], paragraphs = [] } = parsed;
  return (
    <div className={`parsed ${compact ? 'compact' : ''}`}>
      {specs.length > 0 && (
        <dl className="spec-list">
          {specs.map((s) => (
            <div key={s.label + s.value}>
              <dt>{humanize(s.label)}</dt>
              <dd>{humanize(s.value)}</dd>
            </div>
          ))}
        </dl>
      )}
      {items.length > 0 && (
        <ul className="component-list">
          {items.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      )}
      {sizeTables.map((t, ti) => {
        const sizes = SIZE_ORDER.filter((s) => t.values[s]);
        return (
          <div className="mini-table" key={ti}>
            {t.label && <p className="mini-table-title">{t.label}</p>}
            <div className="mini-table-row">
              {sizes.map((s) => (
                <span key={s}>
                  <b>{s}</b>
                  {t.values[s]}
                </span>
              ))}
            </div>
          </div>
        );
      })}
      {bullets.length > 0 && (
        <div>
          {bulletsTitle && <p className="mini-table-title">{bulletsTitle}</p>}
          <ul className="check-list">
            {bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
      )}
      {paragraphs.map((p) => (
        <p key={p} className="para">
          {p}
        </p>
      ))}
    </div>
  );
}
