// Transforme le texte libre d'une "functionality" en données structurées :
//   - paragraphs : phrases d'argumentaire
//   - specs      : couples "libellé : valeur"
//   - items      : lignes courtes (références de composants)
//   - bullets    : listes à puces ("- ...")
//   - sizeTables : valeurs par taille ("XS - 400 mm", "M/L : 172,5 mm")
import { cap } from './format.js';

export const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const SIZE_TOKEN = '(?:XXL|2XL|XL|XS|S|M|L)';
const SIZE_LINE = new RegExp(`^(${SIZE_TOKEN}(?:\\s*\\/\\s*${SIZE_TOKEN})*)\\s*[-–:]\\s*(.+)$`);

export const normalizeSize = (s) => (s === '2XL' ? 'XXL' : s);

export function parseFunctionalityText(text = '') {
  const out = { paragraphs: [], specs: [], items: [], bullets: [], bulletsTitle: null, sizeTables: [] };
  let heading = null;
  let table = null;

  for (const raw of String(text).replace(/\r/g, '').split('\n')) {
    const line = raw.trim().replace(/\s+/g, ' ');
    if (!line) {
      table = null;
      continue;
    }

    const size = line.match(SIZE_LINE);
    if (size) {
      if (!table) {
        table = { label: heading, values: {} };
        out.sizeTables.push(table);
      }
      size[1].split('/').forEach((s) => {
        table.values[normalizeSize(s.trim())] = size[2].trim();
      });
      continue;
    }
    table = null;

    if (line.startsWith('- ')) {
      if (!out.bullets.length) out.bulletsTitle = heading;
      out.bullets.push(line.slice(2).trim());
      continue;
    }

    if (line.endsWith(':')) {
      heading = line.slice(0, -1).trim();
      continue;
    }

    const kv = line.match(/^([^:]{2,45}?)\s*:\s*(.+)$/);
    if (kv && !/[.!?]$/.test(kv[1])) {
      out.specs.push({ label: cap(heading ? `${heading} · ${kv[1]}` : kv[1]), value: kv[2].trim() });
      continue;
    }

    heading = null;
    if (line.length <= 60) out.items.push(line.replace(/\.$/, ''));
    else out.paragraphs.push(line);
  }
  return out;
}

export const isParsedEmpty = (p) =>
  !p || (!p.paragraphs.length && !p.specs.length && !p.items.length && !p.bullets.length && !p.sizeTables.length);
