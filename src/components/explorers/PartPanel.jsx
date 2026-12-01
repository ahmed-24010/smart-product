import { ChevronLeft, ChevronRight, Compass, Star } from 'lucide-react';
import ParsedContent from '../ParsedContent.jsx';

/** Panneau de détail d'une partie du produit : rôle, caractéristiques, avantages. */
export default function PartPanel({ part, index, total, onPrev, onNext }) {
  const Icon = part.icon;
  const { paragraphs = [], ...facts } = part.content;
  const hasFacts = facts.specs?.length || facts.items?.length || facts.sizeTables?.length || facts.bullets?.length;
  return (
    <div className="part-panel" key={part.id} aria-live="polite">
      <div className="part-panel-head">
        <span className="smart-icon" aria-hidden="true">
          <Icon size={22} />
        </span>
        <div>
          {part.content.eyebrow && <p className="eyebrow">{part.content.eyebrow}</p>}
          <h3>{part.label}</h3>
        </div>
        <span className="part-count">
          {index + 1}/{total}
        </span>
      </div>

      <div className="part-role">
        <Compass size={16} aria-hidden="true" />
        <p>
          <strong>À quoi ça sert ? </strong>
          {part.role}
        </p>
      </div>

      {hasFacts ? (
        <div className="part-block">
          <p className="part-block-title">Caractéristiques</p>
          <ParsedContent parsed={{ ...facts, paragraphs: [] }} compact />
        </div>
      ) : null}

      {paragraphs.length > 0 && (
        <div className="part-block">
          <p className="part-block-title">
            <Star size={14} aria-hidden="true" /> Les avantages pour vous
          </p>
          {paragraphs.map((p) => (
            <p key={p} className="para">
              {p}
            </p>
          ))}
        </div>
      )}

      <div className="part-nav">
        <button type="button" onClick={onPrev} aria-label="Partie précédente">
          <ChevronLeft size={18} /> Précédent
        </button>
        <button type="button" onClick={onNext} aria-label="Partie suivante">
          Suivant <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
