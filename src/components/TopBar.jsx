import { useState } from 'react';
import { ScanSearch, Check, X } from 'lucide-react';

/** Barre supérieure : sélecteur de produit + badge expliquant la détection de catégorie. */
export default function TopBar({ products, current, onSwitch, profile, reasons = [] }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="logo">
          <span className="logo-mark" aria-hidden="true">🦎</span>
          <span>
            <strong>Smart Product</strong>
            <small>Description caméléon</small>
          </span>
        </div>

        <nav className="switcher" aria-label="Choisir un produit">
          {products.map((p) => (
            <button key={p.id} type="button" className={p.id === current.id ? 'active' : ''} aria-pressed={p.id === current.id} onClick={() => onSwitch(p)}>
              {p.short}
            </button>
          ))}
        </nav>

        {profile && (
          <div className="detect">
            <button type="button" className="detect-badge" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
              <ScanSearch size={16} aria-hidden="true" />
              Profil détecté : <strong>{profile.label}</strong>
            </button>
            {open && (
              <div className="detect-pop" role="dialog" aria-label="Comment la catégorie a été détectée">
                <div className="detect-pop-head">
                  <strong>Pourquoi ce profil ?</strong>
                  <button type="button" className="icon-btn" onClick={() => setOpen(false)} aria-label="Fermer">
                    <X size={16} />
                  </button>
                </div>
                <p>Signaux lus dans le JSON du produit :</p>
                <ul>
                  {reasons.map((r) => (
                    <li key={r.key} className={r.hit ? 'hit' : ''}>
                      {r.hit ? <Check size={14} aria-label="signal reconnu" /> : <span className="dot" aria-hidden="true" />}
                      <span>{r.label}</span>
                      <code>{r.value}</code>
                    </li>
                  ))}
                </ul>
                <p className="muted">{profile.pitch}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
