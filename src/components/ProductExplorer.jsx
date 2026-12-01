import { useEffect, useState } from 'react';
import { MousePointerClick, Info } from 'lucide-react';
import HotspotExplorer from './explorers/HotspotExplorer.jsx';
import SockExplorer from './explorers/SockExplorer.jsx';
import PartPanel from './explorers/PartPanel.jsx';

/** Fonctionnalité 2 : exploration interactive du produit. Le type de vue dépend du profil. */
export default function ProductExplorer({ explorer, model }) {
  const { parts } = explorer;
  const [selected, setSelected] = useState(parts[0].id);

  useEffect(() => {
    if (!parts.some((p) => p.id === selected)) setSelected(parts[0].id);
  }, [parts, selected]);

  const index = Math.max(0, parts.findIndex((p) => p.id === selected));
  const part = parts[index];
  const go = (d) => setSelected(parts[(index + d + parts.length) % parts.length].id);

  return (
    <section id="explorer" className="block" aria-labelledby="explorer-title">
      <div className="block-head">
        <p className="eyebrow">Produit interactif</p>
        <h2 id="explorer-title">{explorer.title}</h2>
        <p className="block-sub">
          <MousePointerClick size={16} aria-hidden="true" /> {explorer.intro}
        </p>
      </div>

      <div className="explorer">
        <div className="explorer-visual">
          {explorer.type === 'hotspots' && model.images[0] && (
            <HotspotExplorer parts={parts} selected={selected} onSelect={setSelected} image={model.images[0]} alt={model.label} />
          )}
          {explorer.type === 'sock' && <SockExplorer parts={parts} selected={selected} onSelect={setSelected} color={model.color?.hex} />}

          <div className="part-tabs" role="tablist" aria-label="Parties du produit">
            {parts.map((p, i) => {
              const Icon = p.icon;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="tab"
                  aria-selected={p.id === selected}
                  className={p.id === selected ? 'active' : ''}
                  onClick={() => setSelected(p.id)}
                >
                  <span className="tab-num">{i + 1}</span>
                  <Icon size={15} aria-hidden="true" />
                  {p.label}
                </button>
              );
            })}
          </div>
          {explorer.disclaimer && (
            <p className="disclaimer">
              <Info size={14} aria-hidden="true" /> {explorer.disclaimer}
            </p>
          )}
        </div>

        <PartPanel part={part} index={index} total={parts.length} onPrev={() => go(-1)} onNext={() => go(1)} />
      </div>
    </section>
  );
}
