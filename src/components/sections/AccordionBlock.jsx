import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import ParsedContent from '../ParsedContent.jsx';

export default function AccordionBlock({ items }) {
  const [open, setOpen] = useState(items[0]?.id);
  return (
    <div className="accordion">
      {items.map((item) => {
        const Icon = item.icon;
        const isOpen = open === item.id;
        return (
          <div key={item.id} className={`acc-item ${isOpen ? 'open' : ''}`}>
            <h3>
              <button
                type="button"
                id={`acc-${item.id}`}
                aria-expanded={isOpen}
                aria-controls={`acc-panel-${item.id}`}
                onClick={() => setOpen(isOpen ? null : item.id)}
              >
                {Icon && (
                  <span className="acc-icon" aria-hidden="true">
                    <Icon size={18} />
                  </span>
                )}
                <span className="acc-title">
                  {item.label}
                  {item.eyebrow && <small>{item.eyebrow}</small>}
                </span>
                <ChevronDown className="chev" size={20} aria-hidden="true" />
              </button>
            </h3>
            <div className="acc-panel" id={`acc-panel-${item.id}`} role="region" aria-labelledby={`acc-${item.id}`} hidden={!isOpen}>
              <ParsedContent parsed={item.parsed} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AdventureBlock({ section }) {
  return (
    <div className="adventure">
      {section.highlights.length > 0 && (
        <ul className="highlights">
          {section.highlights.map((h, i) => (
            <li key={h} style={{ '--i': i }}>
              {h}
            </li>
          ))}
        </ul>
      )}
      {section.items.length > 0 && <AccordionBlock items={section.items} />}
    </div>
  );
}
