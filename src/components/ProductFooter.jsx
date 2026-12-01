import { Database } from 'lucide-react';
import { fmtDate } from '../core/format.js';

export default function ProductFooter({ product, source, profile }) {
  return (
    <footer className="product-footer">
      <Database size={18} aria-hidden="true" />
      <p>
        Toutes les informations de cette page sont extraites de <code>{source.split('/').pop()}</code>
        {product.updatedAt && <> (données mises à jour le {fmtDate(product.updatedAt)})</>}. Mise en page générée
        automatiquement avec le profil <strong>{profile.label}</strong>.
      </p>
    </footer>
  );
}
