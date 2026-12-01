import { imageUrl } from '../../data/products.js';

/** Photo réelle du produit avec des points cliquables positionnés en pourcentage. */
export default function HotspotExplorer({ parts, selected, onSelect, image, alt }) {
  const current = parts.find((p) => p.id === selected);
  return (
    <div
      className="hotspot-stage"
      style={current ? { '--sx': `${current.at[0]}%`, '--sy': `${current.at[1]}%` } : undefined}
    >
      <img src={imageUrl(image, 1000)} alt={alt} draggable="false" />
      <div className="spotlight" aria-hidden="true" />
      {parts.map((p, i) => (
        <button
          key={p.id}
          type="button"
          className={`hotspot ${p.id === selected ? 'active' : ''}`}
          style={{ left: `${p.at[0]}%`, top: `${p.at[1]}%` }}
          onClick={() => onSelect(p.id)}
          aria-pressed={p.id === selected}
          aria-label={p.label}
        >
          <span className="hotspot-dot">{i + 1}</span>
          <span className="hotspot-label">{p.label}</span>
        </button>
      ))}
    </div>
  );
}
