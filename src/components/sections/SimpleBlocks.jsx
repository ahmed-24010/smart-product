import { Quote, Globe } from 'lucide-react';
import { cap, fmtNumber, humanize } from '../../core/format.js';
import ParsedContent from '../ParsedContent.jsx';

export function IntroBlock({ section }) {
  const [first, ...rest] = (section.lead || '').split('\n').map((s) => s.trim()).filter(Boolean);
  return (
    <div className="intro">
      {first && (
        <p className="intro-lead">
          <Quote size={22} aria-hidden="true" />
          <span>
            {first}
            {rest.length > 0 && <span className="intro-lead-rest"> {rest.join(' ')}</span>}
          </span>
        </p>
      )}
      <div className="intro-body">
        {section.text && <p className="para strong">{section.text}</p>}
        {section.paragraphs.filter((p) => p !== section.text).map((p) => (
          <p key={p} className="para">
            {p}
          </p>
        ))}
      </div>
    </div>
  );
}

export function AudienceBlock({ section }) {
  return (
    <div className="audience">
      {section.groups.map((g) => (
        <div key={g.label} className="audience-group">
          <p className="audience-label">{g.label}</p>
          <ul className="chips big">
            {g.values.map((v) => (
              <li key={v}>{cap(v)}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function BenefitsBlock({ section, profile }) {
  return (
    <ul className="benefits">
      {section.items.map((b, i) => {
        const Icon = profile.benefitIcon(b.label);
        return (
          <li key={b.label} style={{ '--i': i }}>
            <span className="smart-icon" aria-hidden="true">
              <Icon size={20} />
            </span>
            <div>
              <h3>{cap(b.label)}</h3>
              <p>{b.value}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function TextBlock({ section }) {
  return (
    <div className="text-block">
      <ParsedContent parsed={section.parsed} />
    </div>
  );
}

const CLIMATE_LABELS = { production: 'Production', transport: 'Transport', use: 'Utilisation', endOfLife: 'Fin de vie' };

export function ClimateBlock({ section }) {
  const { total, parts } = section.climate;
  return (
    <div className="climate">
      <div className="climate-total">
        <Globe size={28} aria-hidden="true" />
        <div>
          <p className="climate-value">
            {fmtNumber(total, 2)} <span>kg CO₂e</span>
          </p>
          <p className="muted">Impact climat total déclaré pour ce produit</p>
        </div>
      </div>
      {parts.length > 0 && (
        <dl className="spec-list">
          {parts.map((p) => (
            <div key={p.key}>
              <dt>{CLIMATE_LABELS[p.key] || humanize(p.key)}</dt>
              <dd>{fmtNumber(p.value, 3)} kg CO₂e</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="disclaimer">Valeurs reprises telles quelles depuis la fiche produit.</p>
    </div>
  );
}
