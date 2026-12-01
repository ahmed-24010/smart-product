import { Wrench, Warehouse, ShieldCheck, FileText, AlertTriangle, CircleSlash, WashingMachine } from 'lucide-react';
import ParsedContent from '../ParsedContent.jsx';

/** Entretien, stockage, pictogrammes, garantie et notice. */
export default function CareBlock({ section }) {
  const { tips, maintenance, storage, instructions, symbols, guarantee, notice, restriction } = section;
  return (
    <div className="care">
      <div className="care-grid">
        {(tips || maintenance) && (
          <div className="care-card">
            <h3>
              <Wrench size={18} aria-hidden="true" /> Bien l’entretenir
            </h3>
            {tips && <ParsedContent parsed={tips} />}
            {maintenance && <p className="para">{maintenance}</p>}
          </div>
        )}
        {instructions.length > 0 && (
          <div className="care-card">
            <h3>
              <WashingMachine size={18} aria-hidden="true" /> Lavage
            </h3>
            <ul className="check-list">
              {instructions.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </div>
        )}
        {storage && (
          <div className="care-card">
            <h3>
              <Warehouse size={18} aria-hidden="true" /> Stockage
            </h3>
            {storage.split('\n').map((s) => (
              <p key={s} className="para">
                {s}
              </p>
            ))}
          </div>
        )}
        {symbols.length > 0 && (
          <div className="care-card">
            <h3>
              <CircleSlash size={18} aria-hidden="true" /> Pictogrammes d’entretien
            </h3>
            <ul className="symbol-list">
              {symbols.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        )}
        {(guarantee?.years || guarantee?.details) && (
          <div className="care-card accent">
            <h3>
              <ShieldCheck size={18} aria-hidden="true" /> Garantie
            </h3>
            {guarantee.details ? (
              <ul className="check-list">
                {guarantee.details.replace(/\.$/, '').split(/,\s*/).map((d) => (
                  <li key={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</li>
                ))}
              </ul>
            ) : (
              guarantee.years != null && (
                <p className="guarantee-years">
                  {guarantee.years} an{guarantee.years > 1 ? 's' : ''}
                </p>
              )
            )}
          </div>
        )}
      </div>

      {restriction && (
        <p className="warning">
          <AlertTriangle size={18} aria-hidden="true" /> {restriction}
        </p>
      )}
      {notice && (
        <a className="ghost-btn link" href={notice} target="_blank" rel="noreferrer">
          <FileText size={16} aria-hidden="true" /> Consulter la notice d’utilisation (PDF)
        </a>
      )}
    </div>
  );
}
