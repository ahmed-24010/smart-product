// Petites fonctions de formatage, sans dépendance au produit.

export const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

export const uniq = (arr) => [...new Set(arr.filter(Boolean))];

/** "10,50 Kg" -> 10.5 ; "1870gr" -> 1870 */
export function parseNumber(value) {
  if (value == null) return null;
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  const m = String(value).replace(/\s/g, '').match(/-?\d+(?:[.,]\d+)?/);
  return m ? parseFloat(m[0].replace(',', '.')) : null;
}

export function fmtNumber(n, digits = 0) {
  return n.toLocaleString('fr-FR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export function fmtPrice(value, currency = 'EUR') {
  if (value == null) return null;
  return value.toLocaleString('fr-FR', { style: 'currency', currency });
}

export function fmtDate(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** Les textes source sont parfois en MAJUSCULES : on les rend lisibles en gardant les sigles. */
const KEEP_UPPER = new Set(['ISO', 'SRAM', 'AF', 'GRVL', 'UV', 'XS', 'S', 'M', 'L', 'XL', 'XXL']);
export function humanize(text) {
  if (!text) return text;
  const letters = text.replace(/[^A-Za-zÀ-ÿ]/g, '');
  const upper = letters.replace(/[^A-ZÀ-Þ]/g, '');
  if (!letters.length || upper.length / letters.length < 0.6) return text;
  const lowered = text
    .split(/(\s+)/)
    .map((w) => (KEEP_UPPER.has(w.replace(/[^A-Z]/g, '')) && w === w.toUpperCase() ? w : w.toLowerCase()))
    .join('');
  return cap(lowered);
}

export function joinFr(list) {
  const items = list.filter(Boolean);
  if (items.length <= 1) return items[0] || '';
  return `${items.slice(0, -1).join(', ')} et ${items[items.length - 1]}`;
}

/** Découpe un texte en phrases (pour extraire des arguments précis). */
export function sentences(text = '') {
  return text
    .split(/\n+|(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 3);
}
