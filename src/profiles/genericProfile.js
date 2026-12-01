// Profil de repli : utilisé quand aucune catégorie connue n'est détectée.
// Il n'affiche que ce que le JSON contient, de façon neutre.
import { Info, Sparkles, BookOpen, Wrench, FlaskConical, Package } from 'lucide-react';
import { cap } from '../core/format.js';
import { accordionFrom, careSection } from '../core/selectors.js';

const genericProfile = {
  key: 'generic',
  label: 'Produit',
  detect: null,
  theme: { accent: '#3643BA', accentInk: '#28318F', accent2: '#E2571B' },
  pitch: 'Les informations clés du produit, organisées automatiquement.',
  benefitIcon: () => Sparkles,

  // Cartes générées à partir des 6 premières caractéristiques structurées.
  cards: Array.from({ length: 6 }, (_, i) => ({
    id: `attr${i}`,
    icon: i === 0 ? Package : Info,
    title: '',
    explain: '',
    build: (p) => {
      const a = p.attributes[i];
      return a ? { title: cap(a.key), value: cap(a.value) } : null;
    },
  })),

  explorer: null,

  sections: [
    {
      id: 'intro', title: 'Présentation', icon: BookOpen,
      build: (p) => (p.catchline || p.designedFor ? { type: 'intro', lead: p.catchline, text: p.designedFor, paragraphs: [] } : null),
    },
    {
      id: 'strengths', title: 'Points forts', icon: Sparkles,
      build: (p) => (p.benefits.length ? { type: 'benefits', items: p.benefits } : null),
    },
    {
      id: 'details', title: 'En détail', icon: Info,
      build: (p) => {
        const items = accordionFrom(p, p.functionalities.map((f) => [new RegExp(`^${f.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`), cap(f.title.toLowerCase()), Info]));
        return items.length ? { type: 'accordion', items } : null;
      },
    },
    { id: 'care', title: 'Entretien', icon: Wrench, build: (p) => careSection(p, null) },
    { id: 'tests', title: 'Tests', icon: FlaskConical, build: (p) => (p.labTests ? { type: 'text', parsed: p.labTests } : null) },
  ],
};

export default genericProfile;
