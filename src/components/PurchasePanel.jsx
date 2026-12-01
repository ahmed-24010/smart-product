import { useEffect, useState } from 'react';
import { Truck, Store, ShoppingBag, CheckCircle2, Tag } from 'lucide-react';
import Stars from './Stars.jsx';
import { fmtDate, fmtPrice } from '../core/format.js';

/** Nom, note, prix, coloris, taille et disponibilité — tout provient des SKU du JSON. */
export default function PurchasePanel({ product, profile, model, onModel, size, onSize }) {
  const [added, setAdded] = useState(false);
  const skus = model.skus;
  const selected = skus.find((s) => s.size === size) || null;
  const ref = selected || skus.find((s) => s.online) || skus[0];

  useEffect(() => setAdded(false), [size, model]);

  const sizeTitle = skus[0]?.sizeGroupLabel ? `Choisir une ${skus[0].sizeGroupLabel}` : 'Choisir une taille';

  return (
    <div className="buy">
      <div className="buy-brand">
        {product.brandLogo ? <img src={product.brandLogo} alt={product.brand || ''} height="22" /> : <span>{product.brand}</span>}
        <span className="pill">{profile.label}</span>
      </div>

      <h1 id="product-title">{model.label || product.name}</h1>
      {product.reviews && <Stars rating={product.reviews.rating} count={product.reviews.count} />}

      {ref?.price != null && (
        <div className="price-block">
          <div className="price-row">
            <span className="price">{fmtPrice(ref.price, ref.currency)}</span>
            {ref.previousPrice > ref.price && <s className="price-old">{fmtPrice(ref.previousPrice, ref.currency)}</s>}
            {ref.discountRate > 0 && ref.previousPrice > ref.price && <span className="discount">-{ref.discountRate} %</span>}
          </div>
          <div className="price-meta">
            {ref.pricePerUnit != null && ref.quantity > 1 && (
              <span>
                Lot de {ref.quantity} · {fmtPrice(ref.pricePerUnit, ref.currency)} l’unité
              </span>
            )}
            {ref.discountEnd && ref.previousPrice > ref.price && <span>Offre valable jusqu’au {fmtDate(ref.discountEnd)}</span>}
          </div>
          {ref.sticker && (
            <span className="sticker">
              <Tag size={14} aria-hidden="true" /> {ref.sticker}
            </span>
          )}
        </div>
      )}

      {product.models.length > 1 && (
        <fieldset className="option-group">
          <legend>
            Coloris : <strong>{model.color?.label}</strong>
          </legend>
          <div className="swatches">
            {product.models.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`swatch ${m.id === model.id ? 'active' : ''} ${m.available ? '' : 'unavailable'}`}
                style={{ '--swatch': m.color?.hex || '#ccc' }}
                onClick={() => onModel(m.id)}
                aria-pressed={m.id === model.id}
                title={`${m.color?.label || m.label}${m.available ? '' : ' (indisponible)'}`}
              >
                <span className="sr-only">{m.color?.label}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {product.models.length === 1 && model.color && (
        <p className="single-color">
          <span className="swatch-dot" style={{ background: model.color.hex }} aria-hidden="true" /> Coloris {model.color.label}
        </p>
      )}

      {skus.length > 0 && (
        <fieldset className="option-group">
          <legend>{sizeTitle}</legend>
          <div className="sizes">
            {skus.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`size-btn ${s.size === size ? 'active' : ''} ${s.available ? '' : 'out'}`}
                onClick={() => onSize(s.size)}
                aria-pressed={s.size === size}
                title={!s.available ? 'Indisponible' : s.online ? 'Disponible en ligne' : 'Disponible en magasin uniquement'}
              >
                {s.size}
                {!s.online && s.available && <small>magasin</small>}
                {!s.available && <small>épuisé</small>}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <button
        type="button"
        className="cta"
        disabled={!selected || !selected.available}
        onClick={() => setAdded(true)}
      >
        {added ? <CheckCircle2 size={18} /> : <ShoppingBag size={18} />}
        {added ? 'Ajouté (démo)' : selected ? (selected.available ? 'Ajouter au panier' : 'Taille indisponible') : 'Sélectionnez une taille'}
      </button>

      <ul className="logistics">
        {ref?.homeDelivery && (
          <li>
            <Truck size={18} aria-hidden="true" />
            Livraison à domicile en {ref.homeDelivery.days} jour{ref.homeDelivery.days > 1 ? 's' : ''} · dès {fmtPrice(ref.homeDelivery.cost, ref.currency)}
          </li>
        )}
        {ref?.pickup && (
          <li>
            <Store size={18} aria-hidden="true" />
            Retrait {ref.pickup.cost === 0 ? 'gratuit' : `à ${fmtPrice(ref.pickup.cost, ref.currency)}`} en {ref.pickup.days} jour{ref.pickup.days > 1 ? 's' : ''}
          </li>
        )}
        {ref?.storeCount > 0 && (
          <li>
            <Store size={18} aria-hidden="true" />
            {selected ? `Taille ${selected.size} : ` : ''}en stock dans {ref.storeCount} magasin{ref.storeCount > 1 ? 's' : ''}
          </li>
        )}
      </ul>
    </div>
  );
}
