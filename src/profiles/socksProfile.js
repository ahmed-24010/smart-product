// Profil "Chaussettes" : matière, confort, maintien, tailles et entretien.
import {
  Leaf, Package, Ruler, Layers, ShieldCheck, Sparkles, Users, WashingMachine, Footprints,
  FlaskConical, Globe, Shirt, Target,
} from 'lucide-react';
import { cap, fmtPrice, fmtNumber, joinFr } from '../core/format.js';
import {
  attr, attrValues, findBenefit, findFunc, careSection, audienceSection,
} from '../core/selectors.js';

const bouclette = (p) => findFunc(p, /bouclette/i);
const mentions = (p, re) => re.test(bouclette(p)?.text || '');

const socksProfile = {
  key: 'socks',
  label: 'Textile · chaussettes',
  detect: /chaussette/,
  theme: { accent: '#3643BA', accentInk: '#28318F', accent2: '#E2571B' },
  pitch: 'Matière, confort, maintien et pointure : l’essentiel pour bien choisir.',

  benefitIcon: (label) =>
    /frottement/i.test(label) ? ShieldCheck : /irritation/i.test(label) ? Sparkles : /maintien/i.test(label) ? Footprints : Sparkles,

  cards: [
    {
      id: 'material', icon: Leaf, title: 'Matière',
      explain: 'Le coton est doux et absorbe la transpiration ; l’élasthanne apporte l’élasticité qui maintient la chaussette en place.',
      build: (p) => {
        const c = p.composition;
        if (!c) {
          const m = attr(p, /mati[èe]re/i);
          return m ? { value: cap(m) } : null;
        }
        const [main, ...rest] = c.materials;
        return { value: `${fmtNumber(main.pct)} % ${main.name.toLowerCase()}`, chips: rest.map((m) => `${fmtNumber(m.pct)} % ${m.name.toLowerCase()}`) };
      },
    },
    {
      id: 'pack', icon: Package, title: 'Conditionnement',
      explain: 'Plusieurs paires identiques : on les fait tourner, elles s’usent moins vite.',
      build: (p, model) => {
        const pack = attr(p, /conditionnement/i);
        const sku = model?.skus.find((s) => s.pricePerUnit) || null;
        if (!pack && !sku) return null;
        return {
          value: cap((pack || `lot de ${sku.quantity}`).trim()),
          detail: sku?.pricePerUnit ? `soit ${fmtPrice(sku.pricePerUnit, sku.currency)} la paire` : null,
        };
      },
    },
    {
      id: 'height', icon: Ruler, title: 'Hauteur',
      explain: 'Une tige haute couvre la cheville et protège des frottements du haut de la chaussure.',
      build: (p) => {
        const h = attr(p, /hauteur de la chaussette/i);
        const tige = attr(p, /type de tige/i);
        if (!h && !tige) return null;
        return { value: cap(h || tige), chips: h && tige ? [cap(tige)] : [] };
      },
    },
    {
      id: 'thickness', icon: Layers, title: 'Épaisseur',
      explain: 'Une chaussette fine se glisse facilement dans toutes les chaussures de sport.',
      build: (p) => {
        const t = attr(p, /[ée]paisseur/i);
        if (!t) return null;
        const opt = attrValues(p, /options/i);
        return { value: cap(t), chips: opt.map(cap) };
      },
    },
    {
      id: 'reinforced', icon: ShieldCheck, title: 'Zones renforcées',
      explain: (p) => findBenefit(p, /frottement/i)?.value || 'Les zones qui s’usent le plus sont renforcées.',
      build: (p) => {
        const zones = attrValues(p, /zones renforc/i).map((z) => z.replace(/^renforts?\s+/i, ''));
        return zones.length ? { value: cap(joinFr(zones)), detail: 'renforcés' } : null;
      },
    },
    {
      id: 'comfort', icon: Sparkles, title: 'Anti-irritation',
      explain: (p) => findBenefit(p, /irritation/i)?.value || 'Conçue pour limiter les irritations.',
      build: (p) => {
        const v = attr(p, /limitation des irritations/i);
        return v ? { value: cap(v) } : null;
      },
    },
    {
      id: 'level', icon: Target, title: 'Niveau',
      explain: (p) => p.designedFor ? cap(p.designedFor.replace(/^le\s+/i, 'Pour le ')) : 'Adapté à votre pratique.',
      build: (p) => {
        const lv = attrValues(p, /niveau de pratique/i);
        const intensity = attr(p, /intensit/i);
        return lv.length ? { value: cap(lv.join(' · ')), chips: intensity ? [cap(intensity)] : [] } : null;
      },
    },
    {
      id: 'wash', icon: WashingMachine, title: 'Lavage',
      explain: 'Facile à entretenir au quotidien, en machine.',
      build: (p) => {
        const wash = p.care.symbols.find((s) => /lavage/i.test(s) && /\d+\s*°C/.test(s));
        const temp = wash?.match(/(\d+)\s*°C/);
        if (!temp) return null;
        const dryer = p.care.symbols.find((s) => /sèche-linge/i.test(s) && /possible/i.test(s));
        return { value: `${temp[1]} °C max`, detail: wash && /normal/i.test(wash) ? 'traitement normal' : null, chips: dryer ? ['Sèche-linge basse température'] : [] };
      },
    },
  ],

  explorer: {
    type: 'sock',
    title: 'Explorez la chaussette',
    intro: 'Survolez ou touchez une zone pour voir comment elle est construite et ce qu’elle vous apporte.',
    disclaimer: 'Schéma illustratif : la couleur suit le coloris sélectionné.',
    parts: [
      {
        id: 'cuff', label: 'Tige', icon: Ruler,
        role: 'La partie qui couvre la cheville et le bas de la jambe.',
        build: (p) => {
          const specs = [['Hauteur', attr(p, /hauteur de la chaussette/i)], ['Type de tige', attr(p, /type de tige/i)]]
            .filter(([, v]) => v).map(([label, value]) => ({ label, value: cap(value) }));
          return specs.length ? { specs } : null;
        },
      },
      {
        id: 'arch', label: 'Maintien', icon: Footprints,
        role: 'La zone qui épouse le pied pour que la chaussette ne glisse pas et ne fasse pas de plis.',
        build: (p) => {
          const b = findBenefit(p, /maintien/i);
          const c = p.composition?.materials.find((m) => /lasthanne/i.test(m.name));
          const specs = c ? [{ label: c.name, value: `${fmtNumber(c.pct)} %` }] : [];
          return b || specs.length ? { paragraphs: b ? [b.value] : [], specs } : null;
        },
      },
      {
        id: 'heel', label: 'Talon', icon: ShieldCheck,
        role: 'Zone de forte friction contre la chaussure à chaque appui.',
        build: (p) => {
          const reinforced = attrValues(p, /zones renforc/i).some((z) => /talon/i.test(z));
          const loop = mentions(p, /talon/i);
          if (!reinforced && !loop) return null;
          return {
            items: [reinforced && 'Renfort talon', loop && 'Bouclette sous le talon'].filter(Boolean),
            paragraphs: [findBenefit(p, /frottement/i)?.value, ...(loop ? bouclette(p).parsed.paragraphs.slice(0, 1) : [])].filter(Boolean),
          };
        },
      },
      {
        id: 'sole', label: 'Plante du pied', icon: Layers,
        role: 'Elle amortit chaque impact et gère l’humidité sous le pied.',
        build: (p) => {
          if (!mentions(p, /plante/i)) return null;
          return { items: ['Bouclette sous la plante'], paragraphs: [findBenefit(p, /irritation/i)?.value, ...bouclette(p).parsed.paragraphs].filter(Boolean) };
        },
      },
      {
        id: 'toe', label: 'Pointe', icon: Target,
        role: 'Elle protège les orteils, très sollicités lors des freinages et changements d’appui.',
        build: (p) => {
          const reinforced = attrValues(p, /zones renforc/i).some((z) => /pointe/i.test(z));
          const loop = mentions(p, /orteil/i);
          if (!reinforced && !loop) return null;
          return { items: [reinforced && 'Renfort pointe', loop && 'Bouclette sous les orteils'].filter(Boolean), paragraphs: [findBenefit(p, /frottement/i)?.value].filter(Boolean) };
        },
      },
    ],
  },

  sections: [
    {
      id: 'intro', title: 'Présentation', icon: Shirt,
      build: (p) => (p.catchline || p.designedFor ? { type: 'intro', lead: p.catchline, text: p.designedFor ? cap(`Conçue pour ${p.designedFor}`) : null, paragraphs: [] } : null),
    },
    {
      id: 'audience', title: 'Pour qui ?', icon: Users,
      build: (p) => audienceSection([
        { label: 'Niveau', values: attrValues(p, /niveau de pratique/i) },
        { label: 'Intensité', values: attrValues(p, /intensit/i) },
        { label: 'Pour', values: p.genders },
        { label: 'Sports', values: p.sports },
      ]),
    },
    {
      id: 'strengths', title: 'Ses points forts', icon: Sparkles,
      build: (p) => (p.benefits.length ? { type: 'benefits', items: p.benefits } : null),
    },
    {
      id: 'material', title: 'Matière & confort', icon: Leaf,
      build: (p) => {
        const f = bouclette(p);
        const chips = [...attrValues(p, /mati[èe]re principale/i), ...attrValues(p, /options/i), ...attrValues(p, /style/i)];
        if (!p.composition && !f) return null;
        return { type: 'composition', composition: p.composition, chips, feature: f ? { title: f.title, parsed: f.parsed } : null };
      },
    },
    {
      id: 'sizes', title: 'Tailles & pointures', icon: Footprints,
      build: (p) => {
        const bySize = new Map();
        p.models.forEach((m) => m.skus.forEach((s) => s.size && !bySize.has(s.size) && bySize.set(s.size, s)));
        const skus = [...bySize.values()].sort((a, b) => a.sortOrder - b.sortOrder);
        const ranges = skus
          .map((s) => {
            const n = s.sizeItems.map(Number).filter(Number.isFinite);
            return n.length ? { label: s.size, min: Math.min(...n), max: Math.max(...n) } : null;
          })
          .filter(Boolean);
        if (!skus.length) return null;
        const columns = [
          { label: 'Pointures', values: Object.fromEntries(ranges.map((r) => [r.label, `du ${r.min} au ${r.max}`])) },
          { label: 'Poids du lot', values: Object.fromEntries(skus.filter((s) => s.weightKg).map((s) => [s.size, `${fmtNumber(s.weightKg * 1000)} g`])) },
        ].filter((c) => Object.keys(c.values).length);
        const lo = ranges.length ? Math.min(...ranges.map((r) => r.min)) : 0;
        const hi = ranges.length ? Math.max(...ranges.map((r) => r.max)) : 0;
        return {
          type: 'sizes',
          finder: ranges.length ? { ranges, unit: '', label: 'Votre pointure', min: lo, max: hi, initial: Math.round((lo + hi) / 2), note: [] } : null,
          columns, rows: skus.map((s) => s.size), weights: [], weightNote: [],
        };
      },
    },
    {
      id: 'care', title: 'Entretien', icon: WashingMachine,
      build: (p) => careSection(p, null),
    },
    {
      id: 'tests', title: 'Testée avant d’être vendue', icon: FlaskConical,
      build: (p) => (p.labTests ? { type: 'text', parsed: p.labTests } : null),
    },
    {
      id: 'climate', title: 'Impact environnemental', icon: Globe,
      build: (p) => (p.climate?.total != null ? { type: 'climate', climate: p.climate } : null),
    },
  ],
};

export default socksProfile;
