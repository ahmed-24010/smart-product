import { ChevronRight } from 'lucide-react';
import ProductGallery from './ProductGallery.jsx';
import PurchasePanel from './PurchasePanel.jsx';

/** En-tête produit : fil d'Ariane, galerie et bloc d'achat. */
export default function ProductHeader({ product, profile, model, onModel, size, onSize }) {
  return (
    <section className="hero" aria-labelledby="product-title">
      {product.breadcrumb.length > 0 && (
        <nav className="breadcrumb" aria-label="Fil d’Ariane">
          {product.breadcrumb.map((c, i) => (
            <span key={c}>
              {i > 0 && <ChevronRight size={14} aria-hidden="true" />}
              {c}
            </span>
          ))}
        </nav>
      )}
      <div className="hero-grid">
        <ProductGallery images={model.images} alt={model.label || product.name} />
        <PurchasePanel product={product} profile={profile} model={model} onModel={onModel} size={size} onSize={onSize} />
      </div>
    </section>
  );
}
