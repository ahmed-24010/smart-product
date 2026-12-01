// Catalogue de démonstration. Ajouter un produit = déposer son JSON dans public/data
// et ajouter une ligne ici. La catégorie est détectée automatiquement.
export const PRODUCTS = [
  { id: 'velo', file: 'data/velo.json', short: 'Vélo gravel' },
  { id: 'chaussettes', file: 'data/chaussettes.json', short: 'Chaussettes' },
];

/** Les images Decathlon acceptent un paramètre de redimensionnement. */
export const imageUrl = (url, size = 900) => (url ? `${url}?f=${size}x${size}` : null);
