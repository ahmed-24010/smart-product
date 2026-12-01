// Profil "Vélo" : quelles informations mettre en avant et comment les organiser.
// Les valeurs viennent toutes du produit analysé ; seuls les textes "Ce que ça change"
// et "À quoi ça sert" sont des explications pédagogiques génériques.
import {
  Weight, Cog, Disc, Layers, Feather, CircleDot, Package, ShieldCheck, Bike, Users, Sparkles,
  Wrench, Armchair, Mountain, Ruler, Gauge, Hand,
} from 'lucide-react';
import { cap, fmtNumber, parseNumber } from '../core/format.js';
import {
  attr, attrValues, findBenefit, findFunc, matchIn, accordionFrom, sizeColumns, toRanges,
  careSection, audienceSection, findSentences,
} from '../core/selectors.js';

const SIZE_PREF = ['M', 'L', 'S', 'XL', 'XS'];
const kg = (v) => v.replace(/\s*kg$/i, ' kg');

const bikeProfile = {
  key: 'bike',
  label: 'Vélo technique',
  detect: /v[ée]lo|gravel|bike|cycl/,
  theme: { accent: '#E2571B', accentInk: '#B3410E', accent2: '#3643BA' },
  pitch: 'Composants, poids, géométrie : on décode la fiche technique.',

  benefitIcon: (label) =>
    /vitesse/i.test(label) ? Cog : /frein/i.test(label) ? Disc : /rendement/i.test(label) ? Gauge
      : /l[ée]g[èe]ret/i.test(label) ? Feather : /charge/i.test(label) ? Package : Sparkles,

  cards: [
    {
      id: 'weight', icon: Weight, title: 'Poids',
      explain: 'Un vélo léger se relance plus facilement, grimpe mieux et se porte sans effort dans les passages techniques.',
      build: (p) => {
        const table = findFunc(p, /POIDS/i)?.parsed.sizeTables[0];
        if (table) {
          const size = SIZE_PREF.find((s) => table.values[s]);
          const nums = Object.values(table.values).map(parseNumber).filter((n) => n != null);
          return {
            value: kg(table.values[size]),
            detail: `en taille ${size}`,
            chips: nums.length > 1 ? [`${fmtNumber(Math.min(...nums), 2)} → ${fmtNumber(Math.max(...nums), 2)} kg selon la taille`] : [],
          };
        }
        const w = attr(p, /poids/i);
        return w ? { value: w } : null;
      },
    },
    {
      id: 'drivetrain', icon: Cog, title: 'Transmission',
      explain: (p) =>
        /mono plateau|1x/i.test(`${findBenefit(p, /vitesse/i)?.value} ${findFunc(p, /TRANSMISSION/i)?.text}`)
          ? 'Un seul plateau à l’avant : une seule manette pour changer de vitesse, moins de réglages et une chaîne plus stable sur les chemins.'
          : 'Plus la plage de vitesses est large, plus il est facile de garder un pédalage régulier en montée comme sur le plat.',
      build: (p) => {
        const speeds = attr(p, /nombre de vitesse/i);
        const b = findBenefit(p, /vitesse/i);
        if (!speeds && !b) return null;
        const parts = b ? b.value.split(/\s+-\s+/) : [];
        return { value: cap(speeds || parts[0]), detail: speeds ? parts[0] : null, chips: parts.slice(1) };
      },
    },
    {
      id: 'brakes', icon: Disc, title: 'Freinage',
      explain: (p) =>
        findFunc(p, /FREIN/i)?.parsed.paragraphs.at(-1) ||
        'Des freins puissants et faciles à doser pour garder le contrôle sur tous les terrains.',
      build: (p) => {
        const type = attr(p, /type de freins/i);
        const b = findBenefit(p, /frein/i);
        if (!type && !b) return null;
        const front = attr(p, /disques avant/i);
        const rear = attr(p, /disques arri/i);
        const chips = [];
        if (front && front === rear) chips.push(`Disques ${front} AV / AR`);
        else {
          if (front) chips.push(`Disque avant ${front}`);
          if (rear) chips.push(`Disque arrière ${rear}`);
        }
        const model = matchIn(b?.value, /(SRAM\s+[A-Z0-9 ]+?)(?:\s+-|$)/i);
        if (model) chips.push(model);
        return { value: cap(type || b.value.split(' - ')[0]), chips };
      },
    },
    {
      id: 'frame', icon: Layers, title: 'Cadre',
      explain: 'C’est la colonne vertébrale du vélo : sa matière et sa conception définissent la légèreté, la rigidité et le confort.',
      build: (p) => {
        const mat = attr(p, /mati[èe]re du cadre/i);
        const f = findFunc(p, /^CADRE/i);
        if (!mat && !f) return null;
        const t = f?.text || '';
        const chips = [];
        const alloy = matchIn(t, /aluminium\s+(\d{4})/i);
        if (alloy) chips.push(`Alu ${alloy}`);
        if (/double [ée]paisseur/i.test(t)) chips.push('Double épaisseur');
        const w = t.match(/(\d[\d\s]*)\s*gr?\b[^.\n]*?taille\s+(\w+)/i);
        if (w) chips.push(`${w[1].trim()} g (taille ${w[2]})`);
        const tyre = matchIn(t, /jusqu'?\s?à\s*(\d+)\s*mm/i);
        if (tyre) chips.push(`Pneus jusqu’à ${tyre} mm`);
        return { value: cap((mat || '').replace(/^cadre\s+/i, '')) || 'Voir détails', chips };
      },
    },
    {
      id: 'fork', icon: Feather, title: 'Fourche',
      explain: 'Elle tient la roue avant et guide la direction : plus elle est rigide, plus le vélo est précis et réactif.',
      build: (p) => {
        const f = findFunc(p, /^FOURCHE/i);
        if (!f) return null;
        const t = f.text;
        const chips = [];
        if (/pivot alu/i.test(t)) chips.push('Pivot aluminium');
        const ins = matchIn(t, /(\w+)\s+inserts?\s+lat/i);
        if (ins) chips.push(`${cap(ins)} inserts latéraux`);
        if (/garde[\s-]?boue/i.test(t)) chips.push('Compatible garde-boue');
        if (/porte[\s-]?bagage/i.test(t)) chips.push('Compatible porte-bagage');
        const mat = /carbone/i.test(f.title + t) ? 'Carbone' : /alumin/i.test(f.title) ? 'Aluminium' : f.title;
        return { value: mat, chips };
      },
    },
    {
      id: 'tyres', icon: CircleDot, title: 'Pneus',
      explain: 'Des pneus larges se gonflent moins : ils accrochent mieux et filtrent les vibrations sur le gravier et les chemins.',
      build: (p) => {
        const f = findFunc(p, /^PNEUS/i);
        const b = findBenefit(p, /rendement/i);
        if (!f && !b) return null;
        const t = `${f?.text || ''} ${b?.value || ''}`;
        const width = matchIn(t, /(\d{2})\s*x\s*700/i) || matchIn(t, /700\s*x\s*(\d{2})/i);
        const model = matchIn(f?.text, /Pneus\s+([A-Z][a-z]+\s+[A-Z][a-z]+)/);
        const chips = [];
        if (model) chips.push(model);
        if (/tubeless/i.test(t)) chips.push('Tubeless ready');
        const mini = matchIn(t, /mini\s*:\s*([\d,.]+\s*bar)/i);
        const maxi = matchIn(t, /maxi\s*:\s*([\d,.]+\s*bar)/i);
        if (mini && maxi) chips.push(`${mini} → ${maxi}`);
        return { value: width ? `${width} mm` : model || 'Voir détails', detail: width ? 'de largeur (roues 700)' : null, chips };
      },
    },
    {
      id: 'load', icon: Package, title: 'Charge maximale',
      explain: 'Le poids total autorisé : le vôtre, celui de vos sacoches et de votre équipement réunis.',
      build: (p) => {
        const v = attr(p, /charge maximale/i);
        return v ? { value: v, detail: 'cycliste + chargement' } : null;
      },
    },
    {
      id: 'guarantee', icon: ShieldCheck, title: 'Garantie',
      explain: 'Un engagement long terme de la marque sur la durabilité du vélo.',
      build: (p) => {
        const g = p.guarantee;
        if (!g?.details && !g?.years) return null;
        const parts = g.details ? g.details.replace(/\.$/, '').split(/,\s*/) : [];
        const life = parts.find((x) => /à vie/i.test(x));
        return {
          value: life ? 'À vie' : `${g.years} ans`,
          detail: life ? life.replace(/^garantie à vie pour le\s*/i, 'sur le ') : null,
          chips: parts.filter((x) => x !== life).map(cap),
        };
      },
    },
  ],

  explorer: {
    type: 'hotspots',
    title: 'Explorez le vélo',
    intro: 'Touchez un point sur la photo pour découvrir chaque composant, son rôle et ce qu’il vous apporte.',
    disclaimer: 'Points placés à titre indicatif sur la photo de profil du produit.',
    parts: [
      { id: 'frame', label: 'Cadre', icon: Layers, at: [50, 44], match: /^CADRE/i,
        role: 'La structure principale : elle relie toutes les pièces, porte votre poids et transmet l’énergie de pédalage.' },
      { id: 'fork', label: 'Fourche', icon: Feather, at: [68.5, 53], match: /^FOURCHE/i,
        role: 'Elle tient la roue avant et assure la direction. Sa rigidité influence la précision et le confort à l’avant.' },
      { id: 'bar', label: 'Guidon', icon: Hand, at: [69, 34.5], match: /PILOTAGE|CINTRE/i,
        role: 'Le poste de pilotage : cintre et potence déterminent votre position et le contrôle du vélo.' },
      { id: 'drivetrain', label: 'Transmission', icon: Cog, at: [44.5, 66.5], match: /^TRANSMISSION/i,
        role: 'Elle transforme la force de vos jambes en mouvement : pédalier, chaîne, cassette et dérailleur.' },
      { id: 'brakes', label: 'Freins', icon: Disc, at: [74.5, 61.5], match: /FREIN/i,
        role: 'Ils ralentissent et arrêtent le vélo. Puissance et dosage sont essentiels en descente et sur sol glissant.' },
      { id: 'wheels', label: 'Roues', icon: Bike, at: [17, 69], match: /^ROUES/i,
        role: 'Elles portent le vélo et les pneus. Leur largeur et leur solidité conditionnent le comportement hors route.' },
      { id: 'tyres', label: 'Pneus', icon: CircleDot, at: [87, 50.5], match: /^PNEUS/i,
        role: 'Seul contact avec le sol : ils assurent l’adhérence, l’amorti des chocs et le rendement.' },
      { id: 'saddle', label: 'Selle', icon: Armchair, at: [34.5, 32], match: /^POSITION|SELLE/i,
        role: 'Votre point d’appui principal : selle et tige de selle conditionnent le confort sur les longues sorties.' },
    ].map((part) => ({
      ...part,
      build: (p) => findFunc(p, part.match) || null,
    })),
  },

  sections: [
    {
      id: 'intro', title: 'Présentation', icon: Bike,
      build: (p) => {
        const f = findFunc(p, /GAMME/i);
        if (!p.catchline && !p.designedFor && !f) return null;
        return { type: 'intro', lead: p.catchline, text: p.designedFor, eyebrow: f?.title, paragraphs: f?.parsed.paragraphs || [] };
      },
    },
    {
      id: 'audience', title: 'Pour quel cycliste ?', icon: Users,
      build: (p) => audienceSection([
        { label: 'Niveau de pratique', values: attrValues(p, /niveau de pratique/i) },
        { label: 'Pratiques', values: p.sports },
        { label: 'Conçu pour', values: p.genders },
        { label: 'Type de vélo', values: [...attrValues(p, /suspension/i), ...attrValues(p, /assistance/i), ...attrValues(p, /taille de roue/i).map((v) => `roues ${v}`)] },
      ]),
    },
    {
      id: 'strengths', title: 'Ses points forts', icon: Sparkles,
      build: (p) => (p.benefits.length ? { type: 'benefits', items: p.benefits } : null),
    },
    {
      id: 'tech', title: 'Technologies & composants', icon: Cog,
      build: (p) => {
        const items = accordionFrom(p, [
          [/^CADRE/i, 'Cadre', Layers], [/^FOURCHE/i, 'Fourche', Feather], [/^TRANSMISSION/i, 'Transmission', Cog],
          [/FREIN/i, 'Freinage', Disc], [/^ROUES/i, 'Roues', Bike], [/^PNEUS/i, 'Pneus', CircleDot],
        ]);
        return items.length ? { type: 'accordion', items } : null;
      },
    },
    {
      id: 'comfort', title: 'Confort & position', icon: Armchair,
      build: (p) => {
        const items = accordionFrom(p, [[/PILOTAGE|CINTRE/i, 'Cintre & potence', Hand], [/^POSITION|SELLE/i, 'Selle & tige de selle', Armchair]]);
        return items.length ? { type: 'accordion', items } : null;
      },
    },
    {
      id: 'adventure', title: 'Gravel & bikepacking', icon: Mountain,
      build: (p) => {
        const highlights = findSentences(p, /bikepacking|sacoche|garde boue|porte bagage|aventur/i, { exclude: /PROTECTION/i });
        const items = accordionFrom(p, [[/PETITES CHOSES|LIVR|BO[IÎ]TE/i, 'Dans la boîte', Package], [/PROTECTION/i, 'Protéger le cadre', ShieldCheck]]);
        if (p.labTests) items.push({ id: 'labtests', label: 'Testé en labo et sur le terrain', eyebrow: 'Tests', icon: Mountain, parsed: p.labTests });
        return highlights.length || items.length ? { type: 'adventure', highlights, items } : null;
      },
    },
    {
      id: 'sizes', title: 'Tailles & poids', icon: Ruler,
      build: (p) => {
        const guide = findFunc(p, /TAILLE/i);
        const weightsF = findFunc(p, /POIDS/i);
        const ranges = toRanges(guide?.parsed.sizeTables[0]?.values);
        const { columns, rows } = sizeColumns(p, (t, f) => {
          if (/TAILLE/i.test(f.title)) return 'Taille du cycliste';
          if (/POIDS/i.test(f.title)) return 'Poids du vélo';
          const label = (t.label || f.title).replace(/\s+selon (les|la) tailles?.*$/i, '');
          return /^hauteur$/i.test(label) ? 'Hauteur tige de selle' : cap(label);
        }, ['Taille du cycliste', 'Poids du vélo']);
        const wt = weightsF?.parsed.sizeTables[0]?.values || {};
        const weights = Object.entries(wt).map(([size, v]) => ({ size, value: parseNumber(v), label: kg(v) })).filter((w) => w.value != null);
        if (!ranges.length && !columns.length && !weights.length) return null;
        const lo = ranges.length ? Math.min(...ranges.map((r) => r.min)) : 0;
        const hi = ranges.length ? Math.max(...ranges.map((r) => r.max)) : 0;
        return {
          type: 'sizes',
          finder: ranges.length ? { ranges, unit: 'cm', label: 'Votre taille', min: lo - 4, max: hi + 4, initial: Math.round((lo + hi) / 2), note: guide.parsed.paragraphs } : null,
          columns, rows, weights, weightNote: weightsF?.parsed.paragraphs || [],
          weightTitle: 'Poids du vélo par taille',
        };
      },
    },
    {
      id: 'care', title: 'Entretien & garantie', icon: Wrench,
      build: (p) => careSection(p, findFunc(p, /ENTRETIEN/i)),
    },
  ],
};

export default bikeProfile;
