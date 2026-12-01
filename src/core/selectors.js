// Sélecteurs réutilisables par les profils de catégorie.
import { SIZE_ORDER, isParsedEmpty } from './textParser.js';
import { sentences } from './format.js';

export const findFunc = (p, re) => p.functionalities.find((f) => re.test(f.title));
export const attrValues = (p, re) => p.attributes.filter((a) => re.test(a.key)).map((a) => a.value);
export const attr = (p, re) => attrValues(p, re)[0] ?? null;
export const findBenefit = (p, re) => p.benefits.find((b) => re.test(b.label));
export const matchIn = (text, re, group = 1) => {
  const m = text ? String(text).match(re) : null;
  return m ? m[group] : null;
};

/** Phrases (issues des fonctionnalités) contenant certains mots-clés. */
export function findSentences(p, re, { exclude } = {}) {
  const out = [];
  p.functionalities
    .filter((f) => !exclude || !exclude.test(f.title))
    .forEach((f) => sentences(f.text).forEach((s) => re.test(s) && !out.includes(s) && out.push(s)));
  return out;
}

/** Construit les éléments d'accordéon à partir d'une liste [regex, libellé, icône]. */
export function accordionFrom(p, defs) {
  const used = new Set();
  const items = defs
    .map(([re, label, icon]) => {
      const f = p.functionalities.find((x) => re.test(x.title) && !used.has(x.id));
      if (!f || isParsedEmpty(f.parsed)) return null;
      used.add(f.id);
      return { id: f.id, label, eyebrow: f.title, icon, parsed: f.parsed };
    })
    .filter(Boolean);
  return items;
}

/** Rassemble toutes les valeurs "par taille" des fonctionnalités sous forme de colonnes. */
export function sizeColumns(p, labeler, firstColumns = []) {
  const cols = [];
  p.functionalities.forEach((f) =>
    f.parsed.sizeTables.forEach((t) => {
      const label = labeler(t, f);
      if (label) cols.push({ label, values: t.values });
    }),
  );
  const rank = (c) => (firstColumns.includes(c.label) ? firstColumns.indexOf(c.label) : firstColumns.length);
  cols.sort((a, b) => rank(a) - rank(b));
  const rows = SIZE_ORDER.filter((s) => cols.some((c) => c.values[s]));
  return { columns: cols, rows };
}

/** "154 - 165 cm" -> {min:154,max:165} */
export function toRanges(values = {}) {
  return SIZE_ORDER.filter((s) => values[s])
    .map((s) => {
      const m = values[s].match(/(\d+)\s*[-–à]\s*(\d+)/);
      return m ? { label: s, min: +m[1], max: +m[2] } : null;
    })
    .filter(Boolean);
}

export function careSection(p, tipsFunc) {
  const c = p.care;
  const instructions = c.instructions.filter((i) => i !== c.maintenance);
  const hasContent =
    tipsFunc || c.maintenance || c.storage || c.symbols.length || instructions.length || p.guarantee || p.notice;
  if (!hasContent) return null;
  return {
    type: 'care',
    tips: tipsFunc?.parsed || null,
    maintenance: c.maintenance,
    storage: c.storage,
    instructions,
    symbols: c.symbols,
    guarantee: p.guarantee,
    notice: p.notice,
    restriction: p.usageRestriction,
  };
}

export function audienceSection(groups) {
  const filled = groups.filter((g) => g.values && g.values.length);
  return filled.length ? { type: 'audience', groups: filled } : null;
}
