// Moteur "caméléon" : détecte la catégorie d'un produit et choisit le profil d'adaptation.
// Pour ajouter une catégorie : créer un profil (detect, theme, cards, explorer, sections)
// puis l'ajouter à PROFILES.
import bikeProfile from './bikeProfile.js';
import socksProfile from './socksProfile.js';
import genericProfile from './genericProfile.js';

const PROFILES = [bikeProfile, socksProfile];

const SIGNAL_LABELS = {
  commercialNature: 'Type commercial',
  nature: 'Nature',
  family: 'Famille',
  subFamily: 'Sous-famille',
  parentNature: 'Univers',
};

export function resolveProfile(product) {
  const signals = Object.keys(SIGNAL_LABELS)
    .filter((k) => product[k])
    .map((k) => ({ key: k, label: SIGNAL_LABELS[k], value: product[k] }));
  const haystack = signals.map((s) => s.value).join(' | ').toLowerCase();
  const profile = PROFILES.find((p) => p.detect.test(haystack)) || genericProfile;
  const reasons = signals.map((s) => ({ ...s, hit: Boolean(profile.detect?.test(String(s.value).toLowerCase())) }));
  return { profile, reasons };
}

/** Applique les règles du profil au produit : ne garde que ce qui contient des données. */
export function buildView(product, profile, model) {
  const cards = profile.cards
    .map((c) => {
      const data = c.build(product, model);
      if (!data || !data.value) return null;
      const explain = typeof c.explain === 'function' ? c.explain(product, model) : c.explain;
      return { id: c.id, icon: c.icon, title: data.title || c.title, explain, ...data };
    })
    .filter(Boolean);

  const explorer = profile.explorer
    ? {
        ...profile.explorer,
        parts: profile.explorer.parts
          .map((part) => {
            const data = part.build(product);
            if (!data) return null;
            // Une "functionality" complète (vélo) ou un contenu construit (chaussettes)
            const content = data.parsed
              ? { eyebrow: data.title, ...data.parsed }
              : { paragraphs: [], specs: [], items: [], bullets: [], sizeTables: [], ...data };
            return { ...part, content };
          })
          .filter(Boolean),
      }
    : null;

  const sections = profile.sections
    .map((s) => {
      const data = s.build(product, model);
      return data ? { id: s.id, title: s.title, icon: s.icon, ...data } : null;
    })
    .filter(Boolean);

  return { cards, explorer: explorer && explorer.parts.length ? explorer : null, sections };
}
