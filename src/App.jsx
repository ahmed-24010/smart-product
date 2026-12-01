import { useEffect, useMemo, useState } from 'react';
import { PRODUCTS } from './data/products.js';
import { useProduct } from './hooks/useProduct.js';
import { buildView } from './profiles/index.js';
import TopBar from './components/TopBar.jsx';
import ProductHeader from './components/ProductHeader.jsx';
import SectionNav from './components/SectionNav.jsx';
import SmartCards from './components/SmartCards.jsx';
import ProductExplorer from './components/ProductExplorer.jsx';
import DynamicSections from './components/DynamicSections.jsx';
import ProductFooter from './components/ProductFooter.jsx';

function readInitialProduct() {
  const id = new URLSearchParams(window.location.search).get('produit');
  return PRODUCTS.find((p) => p.id === id) || PRODUCTS[0];
}

export default function App() {
  const [entry, setEntry] = useState(readInitialProduct);
  const state = useProduct(entry);
  const [modelId, setModelId] = useState(null);
  const [size, setSize] = useState(null);

  const product = state.status === 'ready' ? state.product : null;
  const profile = state.status === 'ready' ? state.profile : null;

  // Réinitialise le coloris / la taille à chaque nouveau produit.
  useEffect(() => {
    if (product) {
      setModelId(product.defaultModelId);
      setSize(null);
    }
  }, [product]);

  const model = product?.models.find((m) => m.id === modelId) || product?.models.find((m) => m.id === product.defaultModelId);
  const view = useMemo(() => (product && profile ? buildView(product, profile, model) : null), [product, profile, model]);

  const switchProduct = (next) => {
    setEntry(next);
    const url = new URL(window.location.href);
    url.searchParams.set('produit', next.id);
    window.history.replaceState(null, '', url);
  };

  // Le thème "caméléon" : couleurs du profil + teinte du coloris sélectionné.
  const themeStyle = profile
    ? {
        '--accent': profile.theme.accent,
        '--accent-ink': profile.theme.accentInk,
        '--accent-2': profile.theme.accent2,
        '--product-tint': model?.color?.hex || '#e9ecf2',
      }
    : undefined;

  const navItems = view
    ? [
        { id: 'cartes', label: 'L’essentiel' },
        ...(view.explorer ? [{ id: 'explorer', label: 'Explorer' }] : []),
        ...view.sections.map((s) => ({ id: s.id, label: s.title })),
      ]
    : [];

  return (
    <div className={`app profile-${profile?.key || 'loading'}`} style={themeStyle}>
      <TopBar products={PRODUCTS} current={entry} onSwitch={switchProduct} profile={profile} reasons={state.reasons} />

      {state.status === 'loading' && (
        <div className="state-screen" role="status">
          <span className="spinner" aria-hidden="true" />
          Analyse du produit…
        </div>
      )}
      {state.status === 'error' && (
        <div className="state-screen error" role="alert">
          {state.error}
        </div>
      )}

      {product && view && model && (
        <main key={product.id} className="page morph-in">
          <ProductHeader product={product} profile={profile} model={model} onModel={setModelId} size={size} onSize={setSize} />
          <SectionNav items={navItems} />
          <SmartCards cards={view.cards} profile={profile} />
          {view.explorer && <ProductExplorer explorer={view.explorer} model={model} />}
          <DynamicSections sections={view.sections} product={product} profile={profile} model={model} size={size} onSize={setSize} />
          <ProductFooter product={product} source={state.source} profile={profile} />
        </main>
      )}
    </div>
  );
}
