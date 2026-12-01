import { useEffect, useState } from 'react';
import { analyzeProduct } from '../core/productAnalyzer.js';
import { resolveProfile } from '../profiles/index.js';

/** Charge un JSON produit, l'analyse puis détecte son profil de catégorie. */
export function useProduct(entry) {
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    let alive = true;
    setState({ status: 'loading' });
    fetch(import.meta.env.BASE_URL + entry.file)
      .then((r) => {
        if (!r.ok) throw new Error(`Impossible de charger ${entry.file} (HTTP ${r.status})`);
        return r.json();
      })
      .then((raw) => {
        if (!alive) return;
        const product = analyzeProduct(raw);
        const { profile, reasons } = resolveProfile(product);
        setState({ status: 'ready', product, profile, reasons, source: entry.file });
      })
      .catch((err) => alive && setState({ status: 'error', error: err.message }));
    return () => {
      alive = false;
    };
  }, [entry.file]);

  return state;
}
