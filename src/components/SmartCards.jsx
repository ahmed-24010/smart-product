import { useState } from 'react';
import { Lightbulb, ChevronDown } from 'lucide-react';

function SmartCard({ card, index }) {
  const [open, setOpen] = useState(false);
  const Icon = card.icon;
  return (
    <article className={`smart-card ${open ? 'open' : ''}`} style={{ '--i': index }}>
      <div className="smart-card-head">
        <span className="smart-icon" aria-hidden="true">
          <Icon size={22} />
        </span>
        <h3>{card.title}</h3>
      </div>
      <p className="smart-value">{card.value}</p>
      {card.detail && <p className="smart-detail">{card.detail}</p>}
      {card.chips?.length > 0 && (
        <ul className="chips">
          {card.chips.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      )}
      {card.explain && (
        <>
          <button type="button" className="smart-why" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            <Lightbulb size={15} aria-hidden="true" />
            Ce que ça change pour vous
            <ChevronDown size={15} className="chev" aria-hidden="true" />
          </button>
          <div className="smart-explain" hidden={!open}>
            <p>{card.explain}</p>
          </div>
        </>
      )}
    </article>
  );
}

/** Fonctionnalité 1 : les caractéristiques clés en cartes visuelles. */
export default function SmartCards({ cards, profile }) {
  if (!cards.length) return null;
  return (
    <section id="cartes" className="block" aria-labelledby="cards-title">
      <div className="block-head">
        <p className="eyebrow">Smart Cards</p>
        <h2 id="cards-title">L’essentiel en un coup d’œil</h2>
        <p className="block-sub">{profile.pitch}</p>
      </div>
      <div className="cards-grid">
        {cards.map((c, i) => (
          <SmartCard key={c.id} card={c} index={i} />
        ))}
      </div>
    </section>
  );
}
