import { useState } from 'react';
import { Ruler, CheckCircle2, Scale } from 'lucide-react';
import { fmtNumber } from '../../core/format.js';

function SizeFinder({ finder, value, onValue, matches, skus, size, onSize }) {
  const unit = finder.unit ? ` ${finder.unit}` : '';
  const span = finder.max - finder.min || 1;
  return (
    <div className="finder">
      <label htmlFor="finder-range" className="finder-label">
        <Ruler size={18} aria-hidden="true" /> {finder.label} : <strong>{value}{unit}</strong>
      </label>
      <input
        id="finder-range"
        type="range"
        min={finder.min}
        max={finder.max}
        value={value}
        onChange={(e) => onValue(+e.target.value)}
        style={{ '--pct': `${((value - finder.min) / span) * 100}%` }}
      />
      <div className="finder-scale" aria-hidden="true">
        {finder.ranges.map((r) => (
          <span
            key={r.label}
            className={matches.includes(r.label) ? 'on' : ''}
            style={{ left: `${((r.min - finder.min) / span) * 100}%`, width: `${(Math.max(r.max - r.min, 1) / span) * 100}%` }}
          >
            {r.label}
          </span>
        ))}
      </div>

      <div className="finder-result" aria-live="polite">
        {matches.length === 0 ? (
          <p>Aucune taille ne couvre cette valeur dans le guide fourni.</p>
        ) : (
          <>
            <p>
              {matches.length > 1 ? 'Entre deux tailles : ' : 'Taille conseillée : '}
              {matches.map((m) => (
                <strong key={m} className="size-tag">
                  {m}
                </strong>
              ))}
            </p>
            <div className="finder-actions">
              {matches.map((m) => {
                const sku = skus.find((s) => s.size === m);
                if (!sku) return null;
                const picked = size === m;
                return (
                  <button key={m} type="button" className={`ghost-btn ${picked ? 'done' : ''}`} onClick={() => onSize(m)} disabled={!sku.available}>
                    {picked && <CheckCircle2 size={16} aria-hidden="true" />}
                    {picked ? `Taille ${m} sélectionnée` : sku.available ? `Choisir la taille ${m}` : `${m} indisponible`}
                  </button>
                );
              })}
            </div>
          </>
        )}
        {finder.note?.map((n) => (
          <p key={n} className="muted small">
            {n}
          </p>
        ))}
      </div>
    </div>
  );
}

function WeightChart({ title, weights, note, highlight }) {
  const max = Math.max(...weights.map((w) => w.value));
  const min = Math.min(...weights.map((w) => w.value));
  const floor = min - (max - min || 1) * 1.5; // échelle resserrée pour rendre les écarts visibles
  return (
    <div className="weight-chart">
      <p className="mini-table-title">
        <Scale size={16} aria-hidden="true" /> {title}
      </p>
      <ul>
        {weights.map((w) => (
          <li key={w.size} className={highlight.includes(w.size) ? 'on' : ''}>
            <span className="wc-size">{w.size}</span>
            <span className="wc-track">
              <span className="wc-bar" style={{ width: `${((w.value - floor) / (max - floor)) * 100}%` }} />
            </span>
            <span className="wc-val">{w.label}</span>
          </li>
        ))}
      </ul>
      <p className="muted small">
        Écart entre la plus petite et la plus grande taille : {fmtNumber(max - min, 2)} kg.
      </p>
      {note.map((n) => (
        <p key={n} className="muted small">
          {n}
        </p>
      ))}
    </div>
  );
}

/** Guide des tailles interactif + tableau comparatif + poids par taille. */
export default function SizesBlock({ section, model, size, onSize }) {
  const { finder } = section;
  const [value, setValue] = useState(finder?.initial ?? 0);
  const matches = finder ? finder.ranges.filter((r) => value >= r.min && value <= r.max).map((r) => r.label) : [];
  const skus = model.skus;

  const availability = (s) => {
    const sku = skus.find((k) => k.size === s);
    if (!sku) return { label: '—', cls: '' };
    if (!sku.available) return { label: 'Épuisé', cls: 'out' };
    return sku.online ? { label: 'En ligne', cls: 'ok' } : { label: 'Magasin', cls: 'store' };
  };

  return (
    <div className="sizes-block">
      {finder && (
        <SizeFinder finder={finder} value={value} onValue={setValue} matches={matches} skus={skus} size={size} onSize={onSize} />
      )}

      <div className="sizes-data">
        {section.columns.length > 0 && (
          <div className="table-wrap">
            <table className="size-table">
              <caption className="sr-only">Comparatif par taille</caption>
              <thead>
                <tr>
                  <th scope="col">Taille</th>
                  {section.columns.map((c) => (
                    <th key={c.label} scope="col">
                      {c.label}
                    </th>
                  ))}
                  <th scope="col">Disponibilité</th>
                </tr>
              </thead>
              <tbody>
                {section.rows.map((r) => {
                  const a = availability(r);
                  return (
                    <tr key={r} className={`${matches.includes(r) ? 'on' : ''} ${size === r ? 'picked' : ''}`}>
                      <th scope="row">{r}</th>
                      {section.columns.map((c) => (
                        <td key={c.label}>{c.values[r] || '—'}</td>
                      ))}
                      <td>
                        <span className={`avail ${a.cls}`}>{a.label}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {section.weights.length > 1 && (
          <WeightChart title={section.weightTitle} weights={section.weights} note={section.weightNote} highlight={matches} />
        )}
      </div>
    </div>
  );
}
